<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

$servername = "localhost";
$username = "root";  // Seu usuário do banco de dados
$password = "";      // Sua senha do banco de dados
$dbname = "projeto"; // Nome do seu banco de dados

// Conectar ao banco de dados
$conn = new mysqli($servername, $username, $password, $dbname);

// Verificar a conexão
if ($conn->connect_error) {
    die(json_encode(["success" => false, "message" => "Erro ao conectar ao banco de dados"]));
}

// Endpoint de login
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents("php://input"), true);

    // Validar se os campos necessários foram enviados
    if (!isset($input['email']) || !isset($input['password'])) {
        echo json_encode(["success" => false, "message" => "Dados incompletos"]);
        exit;
    }

    $email = $conn->real_escape_string($input['email']);
    $password = $conn->real_escape_string($input['password']);

    // Preparar a consulta SQL para evitar SQL Injection
    $stmt = $conn->prepare("SELECT * FROM users WHERE email = ?");
    $stmt->bind_param("s", $email);  // Bind do parâmetro para o email
    $stmt->execute();
    $result = $stmt->get_result();

    // Verificar se o usuário existe
    if ($result->num_rows > 0) {
        $user = $result->fetch_assoc();

        // Verificar se a senha corresponde ao hash armazenado no banco
        if (password_verify($password, $user['password'])) {
            echo json_encode(["success" => true, "user" => $user]);
        } else {
            echo json_encode(["success" => false, "message" => "Credenciais inválidas"]);
        }
    } else {
        echo json_encode(["success" => false, "message" => "Credenciais inválidas"]);
    }

    // Fechar a consulta e a conexão com o banco de dados
    $stmt->close();
}

$conn->close();
?>
