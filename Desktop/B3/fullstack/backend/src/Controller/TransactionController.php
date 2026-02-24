<?php

namespace App\Controller;

use App\Entity\Transaction;
use App\Repository\CategoryRepository;
use App\Repository\TransactionRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

#[Route('/api/transactions')]
class TransactionController extends AbstractController
{
    private function transactionToArray(Transaction $t): array
    {
        $category = $t->getCategory();
        return [
            'id' => $t->getId(),
            'amount' => (float) $t->getAmount(),
            'description' => $t->getDescription(),
            'date' => $t->getDate()?->format('Y-m-d'),
            'type' => $t->getType(),
            'notes' => $t->getNotes(),
            'createdAt' => $t->getCreatedAt()?->format('Y-m-d H:i:s'),
            'category' => $category ? [
                'id' => $category->getId(),
                'name' => $category->getName(),
                'color' => $category->getColor(),
                'icon' => $category->getIcon(),
                'type' => $category->getType(),
            ] : null,
        ];
    }

    #[Route('', name: 'api_transactions_list', methods: ['GET'])]
    public function index(Request $request, TransactionRepository $repo): JsonResponse
    {
        $filters = array_filter([
            'type' => $request->query->get('type'),
            'category' => $request->query->get('category'),
            'startDate' => $request->query->get('startDate'),
            'endDate' => $request->query->get('endDate'),
            'search' => $request->query->get('search'),
        ]);

        $page = max(1, (int) $request->query->get('page', 1));
        $limit = min(100, max(1, (int) $request->query->get('limit', 20)));

        $result = $repo->findByUserWithFilters($this->getUser(), $filters, $page, $limit);
        $result['data'] = array_map([$this, 'transactionToArray'], $result['data']);

        return $this->json($result);
    }

    #[Route('', name: 'api_transactions_create', methods: ['POST'])]
    public function create(
        Request $request,
        EntityManagerInterface $em,
        ValidatorInterface $validator,
        CategoryRepository $categoryRepo
    ): JsonResponse {
        $data = json_decode($request->getContent(), true);
        if (!$data) {
            return $this->json(['message' => 'Données invalides.'], Response::HTTP_BAD_REQUEST);
        }

        $transaction = new Transaction();
        $transaction->setAmount((string) ($data['amount'] ?? 0));
        $transaction->setDescription($data['description'] ?? '');
        $transaction->setType($data['type'] ?? '');
        $transaction->setNotes($data['notes'] ?? null);
        $transaction->setUser($this->getUser());

        // Parse date
        try {
            $date = new \DateTime($data['date'] ?? 'today');
            $transaction->setDate($date);
        } catch (\Exception $e) {
            return $this->json(['message' => 'Format de date invalide.'], Response::HTTP_BAD_REQUEST);
        }

        // Set category if provided
        if (!empty($data['categoryId'])) {
            $category = $categoryRepo->find($data['categoryId']);
            if (!$category || $category->getUser() !== $this->getUser()) {
                return $this->json(['message' => 'Catégorie invalide.'], Response::HTTP_BAD_REQUEST);
            }
            $transaction->setCategory($category);
        }

        $errors = $validator->validate($transaction);
        if (count($errors) > 0) {
            $errorMessages = [];
            foreach ($errors as $error) {
                $errorMessages[$error->getPropertyPath()] = $error->getMessage();
            }
            return $this->json(['message' => 'Validation échouée.', 'errors' => $errorMessages], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $em->persist($transaction);
        $em->flush();

        return $this->json($this->transactionToArray($transaction), Response::HTTP_CREATED);
    }

    #[Route('/{id}', name: 'api_transactions_show', methods: ['GET'])]
    public function show(Transaction $transaction): JsonResponse
    {
        if ($transaction->getUser() !== $this->getUser()) {
            return $this->json(['message' => 'Accès refusé.'], Response::HTTP_FORBIDDEN);
        }
        return $this->json($this->transactionToArray($transaction));
    }

    #[Route('/{id}', name: 'api_transactions_update', methods: ['PUT'])]
    public function update(
        Transaction $transaction,
        Request $request,
        EntityManagerInterface $em,
        ValidatorInterface $validator,
        CategoryRepository $categoryRepo
    ): JsonResponse {
        if ($transaction->getUser() !== $this->getUser()) {
            return $this->json(['message' => 'Accès refusé.'], Response::HTTP_FORBIDDEN);
        }

        $data = json_decode($request->getContent(), true);

        if (isset($data['amount'])) $transaction->setAmount((string) $data['amount']);
        if (isset($data['description'])) $transaction->setDescription($data['description']);
        if (isset($data['type'])) $transaction->setType($data['type']);
        if (array_key_exists('notes', $data)) $transaction->setNotes($data['notes']);

        if (isset($data['date'])) {
            try {
                $transaction->setDate(new \DateTime($data['date']));
            } catch (\Exception $e) {
                return $this->json(['message' => 'Format de date invalide.'], Response::HTTP_BAD_REQUEST);
            }
        }

        if (array_key_exists('categoryId', $data)) {
            if ($data['categoryId'] === null) {
                $transaction->setCategory(null);
            } else {
                $category = $categoryRepo->find($data['categoryId']);
                if (!$category || $category->getUser() !== $this->getUser()) {
                    return $this->json(['message' => 'Catégorie invalide.'], Response::HTTP_BAD_REQUEST);
                }
                $transaction->setCategory($category);
            }
        }

        $errors = $validator->validate($transaction);
        if (count($errors) > 0) {
            $errorMessages = [];
            foreach ($errors as $error) {
                $errorMessages[$error->getPropertyPath()] = $error->getMessage();
            }
            return $this->json(['message' => 'Validation échouée.', 'errors' => $errorMessages], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $em->flush();

        return $this->json($this->transactionToArray($transaction));
    }

    #[Route('/{id}', name: 'api_transactions_delete', methods: ['DELETE'])]
    public function delete(Transaction $transaction, EntityManagerInterface $em): JsonResponse
    {
        if ($transaction->getUser() !== $this->getUser()) {
            return $this->json(['message' => 'Accès refusé.'], Response::HTTP_FORBIDDEN);
        }

        $em->remove($transaction);
        $em->flush();

        return $this->json(null, Response::HTTP_NO_CONTENT);
    }
}
