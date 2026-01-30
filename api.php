<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *'); // Für Testzwecke - später einschränken
header('Access-Control-Allow-Methods: GET, POST, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

$dbFile = __DIR__ . '/database.db';
$pdo = new PDO("sqlite:$dbFile");
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

// Tabellen anlegen (einmalig)
$pdo->exec("
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        category TEXT NOT NULL
    )
");

$pdo->exec("
    CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE
    )
");

$pdo->exec("
    CREATE TABLE IF NOT EXISTS entries (
        id TEXT PRIMARY KEY,
        user_name TEXT NOT NULL,
        category TEXT NOT NULL,
        project_name TEXT NOT NULL,
        month TEXT NOT NULL,
        type TEXT NOT NULL,
        role TEXT NOT NULL,
        hours REAL NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
");

// Default-Daten (nur wenn Tabellen leer)
$defaultUsers = [
    ["Gregor M. Färber", "Leitung ICT"],
    ["Carlo Donno", "Assistent und Projektsupport ICT"],
    ["Vladimir Tamilia", "Technik ICT"],
    ["Oliver Birchler", "Technik ICT"],
    ["Yvonne Hug", "Technik ICT"],
    ["Stevan Milosevic", "Technik ICT"],
    ["Daniel Oswald", "Technik ICT"],
    ["Oliver Schleier", "Technik ICT"],
    ["Lars Vuillemin", "Technik ICT"],
    ["Raphael Werz", "Applikationen ICT"],
    ["Lucien Adam", "Applikationen ICT"],
    ["Daniel Fisler", "Applikationen ICT"],
    ["Tim Heitmann", "Applikationen ICT"],
    ["Andreas Ludwig", "Applikationen ICT"],
    ["Kevin Sprecher", "Applikationen ICT"],
    ["Andjelina Tosic", "Applikationen ICT"],
    ["Mirkan Bakir", "Applikationen ICT"],
    ["Patrick Carcaiso", "Applikationen ICT"],
    ["Sam Shahab", "Service und Support ICT"],
    ["Stefan Krinulovic", "Service und Support ICT"],
    ["Max Laubscher", "Service und Support ICT"],
    ["Silvio Odermatt", "Service und Support ICT"],
    ["Remy Baumann", "Personal in Ausbildung"],
    ["Flurin Bürer", "Personal in Ausbildung"],
    ["Alina Steiner", "Personal in Ausbildung"],
    ["Denis Tamilia", "Personal in Ausbildung"]
];

$defaultProjects = [
    "Datenklassifikation", "SoC", "Einführung SSO@ENTRA", "Digitalisierung Transformation",
    "Laboranbindung ZLM", "SSO ORBIS", "Einführung TarDoc", "BackupM365 Cloud-Infrastruktur"
];

// Users Defaults einfügen
$stmt = $pdo->query("SELECT COUNT(*) FROM users");
if ($stmt->fetchColumn() == 0) {
    $insert = $pdo->prepare("INSERT INTO users (name, category) VALUES (?, ?)");
    foreach ($defaultUsers as $u) $insert->execute($u);
}

// Projects Defaults einfügen
$stmt = $pdo->query("SELECT COUNT(*) FROM projects");
if ($stmt->fetchColumn() == 0) {
    $insert = $pdo->prepare("INSERT INTO projects (name) VALUES (?)");
    foreach ($defaultProjects as $p) $insert->execute([$p]);
}

$method = $_SERVER['REQUEST_METHOD'];
$type = $_GET['type'] ?? '';

if (!$type) {
    http_response_code(400);
    echo json_encode(['error' => 'Type fehlt (users/projects/entries)']);
    exit;
}

switch ($type) {
    case 'users':
        if ($method === 'GET') {
            $stmt = $pdo->query("SELECT name, category FROM users ORDER BY category, name");
            echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        } elseif ($method === 'POST') {
            $data = json_decode(file_get_contents('php://input'), true);
            if (empty($data['name']) || empty($data['category'])) {
                http_response_code(400);
                echo json_encode(['error' => 'Name oder Category fehlt']);
                exit;
            }
            try {
                $insert = $pdo->prepare("INSERT INTO users (name, category) VALUES (?, ?)");
                $insert->execute([$data['name'], $data['category']]);
                echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
            } catch (PDOException $e) {
                http_response_code(409);
                echo json_encode(['error' => 'User existiert bereits']);
            }
        } else {
            http_response_code(405);
            echo json_encode(['error' => 'Methode nicht erlaubt']);
        }
        break;

    case 'projects':
        if ($method === 'GET') {
            $stmt = $pdo->query("SELECT name FROM projects ORDER BY name");
            echo json_encode($stmt->fetchAll(PDO::FETCH_COLUMN));
        } elseif ($method === 'POST') {
            $data = json_decode(file_get_contents('php://input'), true);
            if (empty($data['name'])) {
                http_response_code(400);
                echo json_encode(['error' => 'Name fehlt']);
                exit;
            }
            try {
                $insert = $pdo->prepare("INSERT INTO projects (name) VALUES (?)");
                $insert->execute([$data['name']]);
                echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
            } catch (PDOException $e) {
                http_response_code(409);
                echo json_encode(['error' => 'Project existiert bereits']);
            }
        } else {
            http_response_code(405);
            echo json_encode(['error' => 'Methode nicht erlaubt']);
        }
	break;

    case 'entries':
    	if ($method === 'GET') {
            $stmt = $pdo->query("
            SELECT 
                id, 
                user_name AS user, 
                category, 
                project_name AS project, 
                month, 
                type, 
                role, 
                hours 
            FROM entries 
            ORDER BY created_at DESC
        ");
        $results = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($results as &$row) {
            $row['hours'] = (float)$row['hours'];
        }

        echo json_encode($results);
    } elseif ($method === 'POST') {
        $data = json_decode(file_get_contents('php://input'), true);
        if (empty($data['user_name']) || empty($data['category']) || empty($data['project_name']) || empty($data['hours'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Pflichtfelder fehlen']);
            exit;
        }

        $id = 'e_' . substr(base_convert(microtime(true) * 10000, 10, 36), -10) . '_' . bin2hex(random_bytes(4));

        try {
            $insert = $pdo->prepare("
                INSERT INTO entries 
                (id, user_name, category, project_name, month, type, role, hours) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ");
            $insert->execute([
                $id,
                $data['user_name'],
                $data['category'],
                $data['project_name'],
                $data['month'] ?? '',
                $data['type'] ?? 'Intern',
                $data['role'] ?? 'Projektmitarbeit',
                $data['hours']
            ]);
            echo json_encode(['success' => true, 'id' => $id]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'DB-Fehler: ' . $e->getMessage()]);
        }
    } elseif ($method === 'DELETE') {
        $id = $_GET['id'] ?? '';
        if (!$id) {
            http_response_code(400);
            echo json_encode(['error' => 'ID fehlt']);
            exit;
        }
        $delete = $pdo->prepare("DELETE FROM entries WHERE id = ?");
        $delete->execute([$id]);
        echo json_encode(['success' => $delete->rowCount() > 0]);
    } else {
        http_response_code(405);
        echo json_encode(['error' => 'Methode nicht erlaubt']);
    }
    break;  
  default:
     http_response_code(400);
     echo json_encode(['error' => 'Ungültiger Type']);
}
?>
