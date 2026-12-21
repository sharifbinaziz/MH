<?php
// Saves an admission request to data/admissions.csv
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { header('Location: index.html'); exit; }
$row = [];
foreach (['name', 'phone', 'course', 'campus'] as $key) {
    $v = trim((string)($_POST[$key] ?? ''));
    if ($v === '' || strlen($v) > 250) { http_response_code(400); exit('Please fill in every box.'); }
    // stop spreadsheet formulas
    $row[] = preg_match('/^[=+\-@]/', $v) ? "'" . $v : $v;
}
$row[] = date('c');
$f = fopen(__DIR__ . '/data/admissions.csv', 'a');
if (!$f || !flock($f, LOCK_EX) || fputcsv($f, $row, ',', '"', '') === false) { http_response_code(500); exit('Could not save. Please call us.'); }
fclose($f);
echo '<meta charset="utf-8"><p>ধন্যবাদ! আমরা শীঘ্রই ফোন করব।</p><a href="index.html">ফিরে যান</a>';
