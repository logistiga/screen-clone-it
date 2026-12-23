<?php

namespace Tests\Unit;

use App\Support\CaisseAchatDescription;
use PHPUnit\Framework\TestCase;

class CaisseAchatDescriptionTest extends TestCase
{
    public function test_bon_number_is_in_the_description(): void
    {
        $achat = (object) ['type' => 'Bon de commande', 'numero' => 'ACH-05005'];
        $this->assertSame('Achat Garage (Bon de commande) - FOURNISSEURS INCONNUS (N°ACH-05005)',
            CaisseAchatDescription::pourAchat($achat, 'FOURNISSEURS INCONNUS'));
    }

    public function test_divers_number_is_in_the_description(): void
    {
        $achat = (object) ['type' => 'Achat divers', 'numero' => ' ACH-05006 '];
        $this->assertSame('Achat Garage (Achat divers) - PETRO GABON (N°ACH-05006)',
            CaisseAchatDescription::pourAchat($achat, 'PETRO GABON'));
    }

    public function test_missing_number_does_not_create_a_fake_reference(): void
    {
        $achat = (object) ['type' => 'Achat pneu', 'numero' => null];
        $this->assertSame('Achat Garage (Achat pneu) - FOURNISSEUR',
            CaisseAchatDescription::pourAchat($achat, 'FOURNISSEUR'));
    }
}