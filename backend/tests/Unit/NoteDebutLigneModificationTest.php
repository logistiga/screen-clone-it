<?php

namespace Tests\Unit;

use App\Services\NoteDebutService;
use PHPUnit\Framework\TestCase;
use ReflectionMethod;

/** Modifier une ligne ne doit pas effacer les champs texte que l'écran n'a pas envoyés. */
class NoteDebutLigneModificationTest extends TestCase
{
    private function attributs(array $ligneData): array
    {
        $service = (new \ReflectionClass(NoteDebutService::class))->newInstanceWithoutConstructor();
        $methode = new ReflectionMethod(NoteDebutService::class, 'attributsLigneModifiee');
        $methode->setAccessible(true);
        return $methode->invoke($service, $ligneData);
    }

    public function test_designation_absente_est_conservee(): void
    {
        $attributs = $this->attributs(['date_debut' => '2026-12-15', 'date_fin' => '2026-12-15', 'tarif_journalier' => 40000]);
        $this->assertArrayNotHasKey('designation', $attributs);
        $this->assertArrayNotHasKey('observations', $attributs);
        $this->assertArrayNotHasKey('reference_justificatif', $attributs);
    }

    public function test_designation_envoyee_est_enregistree(): void
    {
        $attributs = $this->attributs([
            'date_debut' => '2026-12-15', 'date_fin' => '2026-12-15', 'tarif_journalier' => 40000,
            'designation' => 'ABSENCE DE PHYTOSANITAIRE', 'reference_justificatif' => '00',
        ]);
        $this->assertSame('ABSENCE DE PHYTOSANITAIRE', $attributs['designation']);
        $this->assertSame('00', $attributs['reference_justificatif']);
    }
}
