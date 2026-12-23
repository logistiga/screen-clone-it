<?php

namespace App\Support;

final class CaisseAchatDescription
{
    public static function pourAchat(object $achat, string $beneficiaire): string
    {
        $numero = trim((string) ($achat->numero ?? ''));
        $reference = $numero !== '' ? " (N°{$numero})" : '';

        return "Achat Garage ({$achat->type}) - {$beneficiaire}{$reference}";
    }
}