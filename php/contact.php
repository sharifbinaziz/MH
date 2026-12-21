<?php
// Simple contact form handler (for traditional hosting)
// For Cloudflare, use Workers instead

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $name = htmlspecialchars($_POST['name'] ?? '');
    $email = htmlspecialchars($_POST['email'] ?? '');
    $phone = htmlspecialchars($_POST['phone'] ?? '');
    $course = htmlspecialchars($_POST['course'] ?? '');
    $message = htmlspecialchars($_POST['message'] ?? '');

    // In production: save to DB or send email
    // For demo:
    $response = [
        'status' => 'success',
        'message' => "Thank you $name! We received your application for $course."
    ];
    echo json_encode($response);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Invalid request']);
}
?>