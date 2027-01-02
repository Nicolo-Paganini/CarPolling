<?php
ini_set('display_errors', '1');
ini_set('display_startup_errors', '1');
error_reporting(E_ALL);
date_default_timezone_set('Europe/Rome');

session_start();
require_once __DIR__ . '/../helpers/ResponseHelper.php';
require_once __DIR__ . '/../controllers/AuthController.php';
require_once __DIR__ . '/../repositories/AuthRepository.php';
require_once __DIR__ . '/../repositories/PassaggioRepository.php';
require_once __DIR__ . '/../controllers/PassaggioController.php';

try {
    require_once __DIR__ . '/../config/database.php';
    $method = $_SERVER['REQUEST_METHOD'];
    $path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    $base = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])), '/');

    if (strpos($path, $base) !== 0) {
        ResponseHelper::error('Percorso non valido', 404);
        exit;
    }
    $resource = trim(substr($path, strlen($base)), '/');
    if ($resource === 'index.php') {
        $resource = '';
    }

    $extra = ['login'=>'POST', 'logout'=>'POST', 'sessione'=>'GET'];
    if (isset($extra[$resource])) {
        if ($method !== $extra[$resource]) {
            header('Allow: ' . $extra[$resource]);
            ResponseHelper::error('Metodo non consentito', 405);
            exit;
        }
        $auth = new AuthController(new AuthRepository($db));
        if ($resource === 'login') {
            $auth->login();
        }
        else if ($resource === 'logout') {
            $auth->logout();
        }
        else if ($resource == 'sessione') {
            $auth->session();
        }
        exit;
    }
    
    if ($method === 'GET' && preg_match('#^passaggi/(\d+)$#', $resource, $matches)) {
        (new PassaggioController(new PassaggioRepository($db)))->dettaglio((int)$matches[1]);
        exit;
    }

    if ($resource === 'passaggi') {
        if ($method === 'GET') {
            (new PassaggioController(new PassaggioRepository($db)))->cerca();
        }
        else if ($method === 'POST') {
            (new PassaggioController(new PassaggioRepository($db)))->inserisci();
        }
        
        exit;
    }

    if ($resource === 'tratte_frequenti') {
        if ($method === 'GET') {
            (new PassaggioController(new PassaggioRepository($db)))->tratteFrequenti();
        }
        exit;
    }

    if ($resource === 'prenotazione') {
        if ($method === 'POST') {
            (new PassaggioController(new PassaggioRepository($db)))->prenota();
        }
        else if ($method === 'GET') {
            (new PassaggioController(new PassaggioRepository($db)))->prenotazioni();
        }
        else if ($method === 'DELETE') {
            (new PassaggioController(new PassaggioRepository($db)))->annullaPrenotazione();
        }
        exit;
    }

    if ($resource === 'segnalazione') {
        if ($method === 'POST') {
            (new PassaggioController(new PassaggioRepository($db)))->segnala();
        }
        exit;
    }
    

    ResponseHelper::error('Risorsa non trovata', 404);

} catch (Throwable $e) {
    error_log($e->getMessage());
    ResponseHelper::error('Errore del server', 500);
}