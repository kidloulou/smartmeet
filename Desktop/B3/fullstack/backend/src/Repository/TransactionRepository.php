<?php

namespace App\Repository;

use App\Entity\Transaction;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Transaction>
 */
class TransactionRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Transaction::class);
    }

    public function findByUserWithFilters(User $user, array $filters = [], int $page = 1, int $limit = 20): array
    {
        $qb = $this->createQueryBuilder('t')
            ->leftJoin('t.category', 'c')
            ->addSelect('c')
            ->where('t.user = :user')
            ->setParameter('user', $user)
            ->orderBy('t.date', 'DESC')
            ->addOrderBy('t.createdAt', 'DESC');

        if (isset($filters['type'])) {
            $qb->andWhere('t.type = :type')
               ->setParameter('type', $filters['type']);
        }

        if (isset($filters['category'])) {
            $qb->andWhere('c.id = :category')
               ->setParameter('category', $filters['category']);
        }

        if (isset($filters['startDate'])) {
            $qb->andWhere('t.date >= :startDate')
               ->setParameter('startDate', new \DateTime($filters['startDate']));
        }

        if (isset($filters['endDate'])) {
            $qb->andWhere('t.date <= :endDate')
               ->setParameter('endDate', new \DateTime($filters['endDate']));
        }

        if (isset($filters['search'])) {
            $qb->andWhere('t.description LIKE :search OR t.notes LIKE :search')
               ->setParameter('search', '%' . $filters['search'] . '%');
        }

        $total = (clone $qb)->select('COUNT(t.id)')->getQuery()->getSingleScalarResult();

        $results = $qb
            ->setFirstResult(($page - 1) * $limit)
            ->setMaxResults($limit)
            ->getQuery()
            ->getResult();

        return [
            'data' => $results,
            'total' => (int) $total,
            'page' => $page,
            'limit' => $limit,
            'pages' => (int) ceil($total / $limit),
        ];
    }

    public function getMonthlyStats(User $user, int $year, int $month): array
    {
        $startDate = new \DateTime(sprintf('%d-%02d-01', $year, $month));
        $endDate = (clone $startDate)->modify('last day of this month');

        $qb = $this->createQueryBuilder('t')
            ->select('t.type, SUM(t.amount) as total')
            ->where('t.user = :user')
            ->andWhere('t.date >= :start')
            ->andWhere('t.date <= :end')
            ->setParameter('user', $user)
            ->setParameter('start', $startDate)
            ->setParameter('end', $endDate)
            ->groupBy('t.type');

        $results = $qb->getQuery()->getResult();

        $stats = ['income' => 0, 'expense' => 0, 'balance' => 0];
        foreach ($results as $result) {
            $stats[$result['type']] = (float) $result['total'];
        }
        $stats['balance'] = $stats['income'] - $stats['expense'];

        return $stats;
    }

    public function getCategoryStats(User $user, int $year, int $month): array
    {
        $startDate = new \DateTime(sprintf('%d-%02d-01', $year, $month));
        $endDate = (clone $startDate)->modify('last day of this month');

        return $this->createQueryBuilder('t')
            ->select('c.name, c.color, c.type, SUM(t.amount) as total')
            ->leftJoin('t.category', 'c')
            ->where('t.user = :user')
            ->andWhere('t.date >= :start')
            ->andWhere('t.date <= :end')
            ->andWhere('t.category IS NOT NULL')
            ->setParameter('user', $user)
            ->setParameter('start', $startDate)
            ->setParameter('end', $endDate)
            ->groupBy('c.id')
            ->orderBy('total', 'DESC')
            ->getQuery()
            ->getResult();
    }

    public function getYearlyStats(User $user, int $year): array
    {
        $startDate = new \DateTime(sprintf('%d-01-01', $year));
        $endDate = new \DateTime(sprintf('%d-12-31', $year));

        $results = $this->createQueryBuilder('t')
            ->select('SUBSTRING(t.date, 1, 7) as month, t.type, SUM(t.amount) as total')
            ->where('t.user = :user')
            ->andWhere('t.date >= :start')
            ->andWhere('t.date <= :end')
            ->setParameter('user', $user)
            ->setParameter('start', $startDate)
            ->setParameter('end', $endDate)
            ->groupBy('month, t.type')
            ->orderBy('month', 'ASC')
            ->getQuery()
            ->getResult();

        $monthly = [];
        foreach ($results as $result) {
            $month = $result['month'];
            if (!isset($monthly[$month])) {
                $monthly[$month] = ['month' => $month, 'income' => 0, 'expense' => 0];
            }
            $monthly[$month][$result['type']] = (float) $result['total'];
        }

        return array_values($monthly);
    }
}
