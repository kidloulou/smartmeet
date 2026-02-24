<?php

namespace App\Controller;

use App\Entity\Category;
use App\Repository\CategoryRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

#[Route('/api/categories')]
class CategoryController extends AbstractController
{
    private function categoryToArray(Category $c): array
    {
        return [
            'id' => $c->getId(),
            'name' => $c->getName(),
            'type' => $c->getType(),
            'color' => $c->getColor(),
            'icon' => $c->getIcon(),
            'createdAt' => $c->getCreatedAt()?->format('Y-m-d H:i:s'),
            'transactionCount' => $c->getTransactions()->count(),
        ];
    }

    #[Route('', name: 'api_categories_list', methods: ['GET'])]
    public function index(Request $request, CategoryRepository $repo): JsonResponse
    {
        $type = $request->query->get('type');
        $categories = $repo->findByUser($this->getUser(), $type);

        return $this->json(array_map([$this, 'categoryToArray'], $categories));
    }

    #[Route('', name: 'api_categories_create', methods: ['POST'])]
    public function create(
        Request $request,
        EntityManagerInterface $em,
        ValidatorInterface $validator
    ): JsonResponse {
        $data = json_decode($request->getContent(), true);
        if (!$data) {
            return $this->json(['message' => 'Données invalides.'], Response::HTTP_BAD_REQUEST);
        }

        $category = new Category();
        $category->setName($data['name'] ?? '');
        $category->setType($data['type'] ?? '');
        $category->setColor($data['color'] ?? '#6366f1');
        $category->setIcon($data['icon'] ?? null);
        $category->setUser($this->getUser());

        $errors = $validator->validate($category);
        if (count($errors) > 0) {
            $errorMessages = [];
            foreach ($errors as $error) {
                $errorMessages[$error->getPropertyPath()] = $error->getMessage();
            }
            return $this->json(['message' => 'Validation échouée.', 'errors' => $errorMessages], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $em->persist($category);
        $em->flush();

        return $this->json($this->categoryToArray($category), Response::HTTP_CREATED);
    }

    #[Route('/{id}', name: 'api_categories_show', methods: ['GET'])]
    public function show(Category $category): JsonResponse
    {
        if ($category->getUser() !== $this->getUser()) {
            return $this->json(['message' => 'Accès refusé.'], Response::HTTP_FORBIDDEN);
        }

        return $this->json($this->categoryToArray($category));
    }

    #[Route('/{id}', name: 'api_categories_update', methods: ['PUT'])]
    public function update(
        Category $category,
        Request $request,
        EntityManagerInterface $em,
        ValidatorInterface $validator
    ): JsonResponse {
        if ($category->getUser() !== $this->getUser()) {
            return $this->json(['message' => 'Accès refusé.'], Response::HTTP_FORBIDDEN);
        }

        $data = json_decode($request->getContent(), true);

        if (isset($data['name'])) $category->setName($data['name']);
        if (isset($data['type'])) $category->setType($data['type']);
        if (isset($data['color'])) $category->setColor($data['color']);
        if (array_key_exists('icon', $data)) $category->setIcon($data['icon']);

        $errors = $validator->validate($category);
        if (count($errors) > 0) {
            $errorMessages = [];
            foreach ($errors as $error) {
                $errorMessages[$error->getPropertyPath()] = $error->getMessage();
            }
            return $this->json(['message' => 'Validation échouée.', 'errors' => $errorMessages], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $em->flush();

        return $this->json($this->categoryToArray($category));
    }

    #[Route('/{id}', name: 'api_categories_delete', methods: ['DELETE'])]
    public function delete(Category $category, EntityManagerInterface $em): JsonResponse
    {
        if ($category->getUser() !== $this->getUser()) {
            return $this->json(['message' => 'Accès refusé.'], Response::HTTP_FORBIDDEN);
        }

        if ($category->getTransactions()->count() > 0) {
            return $this->json([
                'message' => 'Impossible de supprimer cette catégorie car elle contient des transactions.'
            ], Response::HTTP_CONFLICT);
        }

        $em->remove($category);
        $em->flush();

        return $this->json(null, Response::HTTP_NO_CONTENT);
    }
}
