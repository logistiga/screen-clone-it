@php
    $recapCode = strtoupper((string) ($doc->devise_conversion ?? ''));
    $recapTaux = (float) ($doc->taux_conversion ?? 0);
    $recapSymbole = ['USD' => '$', 'EUR' => '€'][$recapCode] ?? null;
@endphp
@if($recapSymbole && $recapTaux > 0)
    <tr>
        <td>Équivalent en {{ $recapCode }}</td>
        <td class="r b">{{ number_format(round((float) $ttc / $recapTaux, 2), 2, ',', ' ') }} {{ $recapSymbole }}</td>
    </tr>
    <tr>
        <td colspan="2" class="muted" style="font-size:7.5px">Taux utilisé : 1 {{ $recapCode }} = {{ number_format($recapTaux, 2, ',', ' ') }} FCFA</td>
    </tr>
@endif