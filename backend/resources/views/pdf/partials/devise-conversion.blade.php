@php
    $devCode = strtoupper((string) ($doc->devise_conversion ?? ''));
    $devTaux = (float) ($doc->taux_conversion ?? 0);
    $devSym = ['USD' => '$', 'EUR' => '€'][$devCode] ?? null;
    $devNom = ['USD' => 'dollars américains (USD)', 'EUR' => 'euros (EUR)'][$devCode] ?? null;
@endphp
@if($devSym && $devTaux > 0)
    @php $devMontant = round(((float) $ttc) / $devTaux, 2); @endphp
    <div style="border:1px solid #93c5fd; background:#eff6ff; border-radius:4px; padding:6px; margin-bottom:8px; page-break-inside: avoid">
        <b style="color:#1d4ed8">RÈGLEMENT INTERNATIONAL ({{ $devCode }})</b><br>
        Montant équivalent : <b>{{ number_format($devMontant, 2, ',', ' ') }} {{ $devSym }}</b><br>
        <span class="muted" style="font-size:8px">La valeur en {{ $devNom }} est calculée sur la base de 1 {{ $devCode }} = {{ number_format($devTaux, 0, ',', ' ') }} FCFA, soit {{ number_format((float) $ttc, 0, ',', ' ') }} FCFA TTC. Le montant en FCFA fait foi.</span>
    </div>
@endif
