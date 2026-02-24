<?php

namespace App\DataFixtures;

use App\Entity\Category;
use App\Entity\Transaction;
use App\Entity\User;
use Doctrine\Bundle\FixturesBundle\Fixture;
use Doctrine\Persistence\ObjectManager;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

class AppFixtures extends Fixture
{
    public function __construct(private UserPasswordHasherInterface $hasher) {}

    public function load(ObjectManager $manager): void
    {
        // Create demo user
        $user = new User();
        $user->setEmail('demo@budget.fr');
        $user->setFirstName('Marie');
        $user->setLastName('Dupont');
        $user->setPassword($this->hasher->hashPassword($user, 'password123'));
        $manager->persist($user);

        // Create categories
        $categoriesData = [
            ['name' => 'Salaire', 'type' => 'income', 'color' => '#22c55e', 'icon' => '💼'],
            ['name' => 'Freelance', 'type' => 'income', 'color' => '#10b981', 'icon' => '💻'],
            ['name' => 'Investissements', 'type' => 'income', 'color' => '#06b6d4', 'icon' => '📈'],
            ['name' => 'Loyer', 'type' => 'expense', 'color' => '#ef4444', 'icon' => '🏠'],
            ['name' => 'Alimentation', 'type' => 'expense', 'color' => '#f97316', 'icon' => '🛒'],
            ['name' => 'Transport', 'type' => 'expense', 'color' => '#f59e0b', 'icon' => '🚗'],
            ['name' => 'Loisirs', 'type' => 'expense', 'color' => '#a855f7', 'icon' => '🎮'],
            ['name' => 'Santé', 'type' => 'expense', 'color' => '#ec4899', 'icon' => '⚕️'],
            ['name' => 'Abonnements', 'type' => 'expense', 'color' => '#3b82f6', 'icon' => '📱'],
            ['name' => 'Restaurants', 'type' => 'expense', 'color' => '#84cc16', 'icon' => '🍕'],
        ];

        $categories = [];
        foreach ($categoriesData as $catData) {
            $cat = new Category();
            $cat->setName($catData['name']);
            $cat->setType($catData['type']);
            $cat->setColor($catData['color']);
            $cat->setIcon($catData['icon']);
            $cat->setUser($user);
            $manager->persist($cat);
            $categories[$catData['name']] = $cat;
        }

        // Create transactions for the last few months
        $now = new \DateTime();
        $transactions = [
            ['amount' => 2800, 'desc' => 'Salaire Janvier', 'type' => 'income', 'cat' => 'Salaire', 'days' => 1],
            ['amount' => 850, 'desc' => 'Loyer Janvier', 'type' => 'expense', 'cat' => 'Loyer', 'days' => 2],
            ['amount' => 45, 'desc' => 'Carburant', 'type' => 'expense', 'cat' => 'Transport', 'days' => 5],
            ['amount' => 120, 'desc' => 'Courses Carrefour', 'type' => 'expense', 'cat' => 'Alimentation', 'days' => 7],
            ['amount' => 500, 'desc' => 'Mission freelance', 'type' => 'income', 'cat' => 'Freelance', 'days' => 10],
            ['amount' => 89, 'desc' => 'Netflix + Spotify', 'type' => 'expense', 'cat' => 'Abonnements', 'days' => 12],
            ['amount' => 65, 'desc' => 'Restaurant avec amis', 'type' => 'expense', 'cat' => 'Restaurants', 'days' => 15],
            ['amount' => 200, 'desc' => 'Vêtements', 'type' => 'expense', 'cat' => 'Loisirs', 'days' => 18],
            ['amount' => 2800, 'desc' => 'Salaire Décembre', 'type' => 'income', 'cat' => 'Salaire', 'days' => 32],
            ['amount' => 850, 'desc' => 'Loyer Décembre', 'type' => 'expense', 'cat' => 'Loyer', 'days' => 33],
            ['amount' => 350, 'desc' => 'Dividendes', 'type' => 'income', 'cat' => 'Investissements', 'days' => 35],
            ['amount' => 95, 'desc' => 'Pharmacie', 'type' => 'expense', 'cat' => 'Santé', 'days' => 38],
            ['amount' => 180, 'desc' => 'Courses hebdomadaires', 'type' => 'expense', 'cat' => 'Alimentation', 'days' => 40],
            ['amount' => 130, 'desc' => 'Sortie concert', 'type' => 'expense', 'cat' => 'Loisirs', 'days' => 42],
            ['amount' => 2800, 'desc' => 'Salaire Novembre', 'type' => 'income', 'cat' => 'Salaire', 'days' => 62],
            ['amount' => 850, 'desc' => 'Loyer Novembre', 'type' => 'expense', 'cat' => 'Loyer', 'days' => 63],
            ['amount' => 800, 'desc' => 'Projet client', 'type' => 'income', 'cat' => 'Freelance', 'days' => 65],
            ['amount' => 75, 'desc' => 'Abonnement gym', 'type' => 'expense', 'cat' => 'Abonnements', 'days' => 67],
            ['amount' => 210, 'desc' => 'Courses semaine', 'type' => 'expense', 'cat' => 'Alimentation', 'days' => 70],
        ];

        foreach ($transactions as $td) {
            $t = new Transaction();
            $t->setAmount((string) $td['amount']);
            $t->setDescription($td['desc']);
            $t->setType($td['type']);
            $t->setUser($user);
            $t->setCategory($categories[$td['cat']]);
            $date = (clone $now)->modify("-{$td['days']} days");
            $t->setDate($date);
            $manager->persist($t);
        }

        $manager->flush();
    }
}
