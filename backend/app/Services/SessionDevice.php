<?php

namespace App\Services;

class SessionDevice
{
    public static function parse(string $userAgent): array
    {
        $result = [
            'device_type' => 'desktop',
            'browser' => 'Unknown',
            'platform' => 'Unknown',
        ];

        // Détection du type d'appareil
        if (preg_match('/Mobile|Android.*Mobile|iPhone|iPod/i', $userAgent)) {
            $result['device_type'] = 'mobile';
        } elseif (preg_match('/iPad|Android(?!.*Mobile)|Tablet/i', $userAgent)) {
            $result['device_type'] = 'tablet';
        }

        // Détection du navigateur
        if (preg_match('/Chrome\/[\d.]+/i', $userAgent) && !preg_match('/Edge|Edg/i', $userAgent)) {
            preg_match('/Chrome\/([\d.]+)/i', $userAgent, $matches);
            $result['browser'] = 'Chrome ' . ($matches[1] ?? '');
        } elseif (preg_match('/Firefox\/[\d.]+/i', $userAgent)) {
            preg_match('/Firefox\/([\d.]+)/i', $userAgent, $matches);
            $result['browser'] = 'Firefox ' . ($matches[1] ?? '');
        } elseif (preg_match('/Safari\/[\d.]+/i', $userAgent) && !preg_match('/Chrome|Chromium/i', $userAgent)) {
            preg_match('/Version\/([\d.]+)/i', $userAgent, $matches);
            $result['browser'] = 'Safari ' . ($matches[1] ?? '');
        } elseif (preg_match('/Edge|Edg\//i', $userAgent)) {
            preg_match('/Edg?\/([\d.]+)/i', $userAgent, $matches);
            $result['browser'] = 'Edge ' . ($matches[1] ?? '');
        } elseif (preg_match('/MSIE|Trident/i', $userAgent)) {
            $result['browser'] = 'Internet Explorer';
        } elseif (preg_match('/Opera|OPR\//i', $userAgent)) {
            $result['browser'] = 'Opera';
        }

        // Détection du système d'exploitation
        if (preg_match('/Windows NT ([\d.]+)/i', $userAgent, $matches)) {
            $versions = [
                '10.0' => 'Windows 10/11',
                '6.3' => 'Windows 8.1',
                '6.2' => 'Windows 8',
                '6.1' => 'Windows 7',
            ];
            $result['platform'] = $versions[$matches[1]] ?? 'Windows';
        } elseif (preg_match('/Mac OS X ([\d_]+)/i', $userAgent, $matches)) {
            $version = str_replace('_', '.', $matches[1]);
            $result['platform'] = 'macOS ' . $version;
        } elseif (preg_match('/iPhone OS ([\d_]+)/i', $userAgent, $matches)) {
            $version = str_replace('_', '.', $matches[1]);
            $result['platform'] = 'iOS ' . $version;
        } elseif (preg_match('/Android ([\d.]+)/i', $userAgent, $matches)) {
            $result['platform'] = 'Android ' . $matches[1];
        } elseif (preg_match('/Linux/i', $userAgent)) {
            $result['platform'] = 'Linux';
        }

        // Nettoyer les versions
        $result['browser'] = trim($result['browser']);
        $result['platform'] = trim($result['platform']);

        return $result;
    }

}
