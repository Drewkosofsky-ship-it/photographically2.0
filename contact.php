
<?php

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    exit("Method not allowed.");
}

$name = trim($_POST["name"] ?? "");
$email = trim($_POST["email"] ?? "");
$subject = trim($_POST["subject"] ?? "");
$message = trim($_POST["message"] ?? "");

$errors = [];

if ($name === "") {
    $errors[] = "Please enter your name.";
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = "Please enter a valid email address.";
}

if ($subject === "") {
    $errors[] = "Please enter a subject.";
}

if ($message === "") {
    $errors[] = "Please enter a message.";
}

function safe($value) {
    return htmlspecialchars($value, ENT_QUOTES, "UTF-8");
}

?>

<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Contact Submission | Photographically</title>
    <link rel="stylesheet" href="css/style.css">
</head>

<body>

<main class="main-content">

    <section class="page-wrap">

        <?php if (!empty($errors)): ?>

            <h1>There was a problem.</h1>

            <?php foreach ($errors as $error): ?>
                <p><?php echo safe($error); ?></p>
            <?php endforeach; ?>

        <?php else: ?>

            <h1>Thank you, <?php echo safe($name); ?>!</h1>

            <p>Your contact form was successfully submitted.</p>

            <p>
                Your subject:
                <?php echo safe($subject); ?>
            </p>

        <?php endif; ?>

        <a href="contact.html">Return to Contact</a>

        <br><br>

        <a href="index.html">Return Home</a>

    </section>

</main>

</body>
</html>
