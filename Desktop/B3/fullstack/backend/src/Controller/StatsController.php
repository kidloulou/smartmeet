<?php

namespace App\Controller;

use App\Repository\TransactionRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/stats')]
class StatsController extends AbstractController
{
    #[Route('/dashboard', name: 'api_stats_dashboard', methods: ['GET'])]
    public function dashboard(Request $request, TransactionRepository $repo): JsonResponse
    {
        $user = $this->getUser();
        $year = (int) $request->query->get('year', date('Y'));
        $month = (int) $request->query->get('month', date('n'));

        $monthlyStats = $repo->getMonthlyStats($user, $year, $month);
        $categoryStats = $repo->getCategoryStats($user, $year, $month);
        $yearlyStats = $repo->getYearlyStats($user, $year);

        // Compute global balance (all time)
        $allResult = $repo->createQueryBuilder('t')
            ->select('t.type, SUM(t.amount) as total')
            ->where('t.user = :user')
            ->setParameter('user', $user)
            ->groupBy('t.type')
            ->getQuery()
            ->getResult();

        $globalIncome = 0;
        $globalExpense = 0;
        foreach ($allResult as $row) {
            if ($row['type'] === 'income') $globalIncome = (float) $row['total'];
            if ($row['type'] === 'expense') $globalExpense = (float) $row['total'];
        }

        return $this->json([
            'global' => [
                'income' => $globalIncome,
                'expense' => $globalExpense,
                'balance' => $globalIncome - $globalExpense,
            ],
            'monthly' => $monthlyStats,
            'categoryBreakdown' => $categoryStats,
            'yearlyTrend' => $yearlyStats,
        ]);
    }

    #[Route('/monthly', name: 'api_stats_monthly', methods: ['GET'])]
    public function monthly(Request $request, TransactionRepository $repo): JsonResponse
    {
        $year = (int) $request->query->get('year', date('Y'));
        $month = (int) $request->query->get('month', date('n'));

        return $this->json($repo->getMonthlyStats($this->getUser(), $year, $month));
    }
}
