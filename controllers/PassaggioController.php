<?php
class PassaggioController {
    private $repository;

    public function __construct($repository) {
        $this->repository = $repository;
    }

    public function cerca() {
        $partenza = $_GET['partenza'] ?? null;
        $data = $_GET['data'] ?? null;

        if (!is_string($partenza) || trim($partenza) === '') {
            ResponseHelper::error('Partenza non valida', 400);
            return;
        }
        else if ($data !== null && (!is_string($data) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $data))) {
            ResponseHelper::error('Data non valida', 400);
            return;
        }

        ResponseHelper::json($this->repository->cerca(trim($partenza), $data));
    }

    public function tratteFrequenti() {
        ResponseHelper::json($this->repository->tratteFrequenti());
    }

    public function inserisci() {
        $utente = $_SESSION['utente'] ?? null;
        
        if (!$utente) {
            ResponseHelper::error('Devi effetuare il login', 401);
            return;
        }
        
        $data = json_decode(file_get_contents('php://input'), true);
        
        foreach (['partenza', 'data', 'ora', 'ritrovo'] as $campo) {
            if (!is_string($data[$campo] ?? null) || !trim($data[$campo])) {
                ResponseHelper::error('Campo mancante: ' . $campo, 400);
                return;
            }
        }

        $partenza = trim($data['partenza']);
        $ritrovo = trim($data['ritrovo']);
        $note = is_string($data['note'] ?? null) ? trim($data['note']) : '';
        $posti = filter_var($data['posti'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 8]]);

        if ($posti === false) {
            ResponseHelper::error('Posti non valido', 400);
            return;
        }

        if (!preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $data['data'], $m) || !checkdate($m[2], $m[3], $m[1]) || $data['data'] < date('Y-m-d')) {
            ResponseHelper::error('Data non valida', 400);
            return;
        }

        if (!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $data['ora'])) {
            ResponseHelper::error('Ora non valida', 400);
            return;
        }

        if ($data['data'] === date('Y-m-d') && $data['ora'] <= date('H:i')) {
            ResponseHelper::error('Orario già passato', 400);
            return;
        }

        if (mb_strlen($partenza) > 100 || mb_strlen($ritrovo) > 100 || mb_strlen($note) > 255) {
            ResponseHelper::error('Dati non validi', 400);
            return;
        }

        $id = $this->repository->inserisci($partenza, $data['data'], $data['ora'], $ritrovo, $posti,
                                            $note === '' ? null : $note, $utente['idutente']);
        ResponseHelper::json(['idpassaggio' => $id], 201);
    }

    public function dettaglio($id) {
        $passaggio = $this->repository->trova($id);
        if (!$passaggio) {
            ResponseHelper::error('Passaggio non trovato', 404);
            return;
        }
        ResponseHelper::json($passaggio);
    }

    public function prenota() {
        $body = json_decode(file_get_contents('php://input'), true);
        $id = filter_var($body['passaggio'] ?? null, FILTER_VALIDATE_INT);
        if ($id === false) {
            ResponseHelper::error('Passaggio non valido', 400);
            return;
        }
        $utente = $_SESSION['utente'] ?? null;
        if (!$utente) {
            ResponseHelper::error('Devi effettuare il login', 401);
            return;
        }
        $errore = $this->repository->prenota($id, $utente['idutente']);
        if ($errore) {
            ResponseHelper::error($errore, 409);
            return;
        }
        ResponseHelper::json(['idpassaggio' => $id], 201);
    }

    public function segnala() {
        $utente = $_SESSION['utente'] ?? null;
        if (!$utente) {
            ResponseHelper::error('Devi effettuare il login', 401);
            return;
        }

        $body = json_decode(file_get_contents('php://input'), true);
        $id = filter_var($body['passaggio'] ?? null, FILTER_VALIDATE_INT);
        $motivo = is_string($body['motivo'] ?? null) ? trim($body['motivo']) : '';

        if ($id === false || $motivo === '' || mb_strlen($motivo) > 255) {
            ResponseHelper::error('Dati non validi', 400);
            return;
        }
        if (!$this->repository->trova($id)) {
            ResponseHelper::error('Passaggio non trovato', 404);
            return;
        }

        $this->repository->segnala($id, $utente['idutente'], $motivo);
        ResponseHelper::json(['ok' => true], 201);
    }

    public function prenotazioni() {
        $utente = $_SESSION['utente'] ?? null;
        if (!$utente) {
            ResponseHelper::error('Devi effettuare il login', 401);
            return;
        }
        ResponseHelper::json($this->repository->prenotazioni($utente['idutente']));
    }

    public function annullaPrenotazione() {
        $body = json_decode(file_get_contents('php://input'), true);
        $id = filter_var($body['idpassaggio'] ?? null, FILTER_VALIDATE_INT);
        if ($id === false) {
            ResponseHelper::error('Passaggio non valido', 400);
            return;
        }
        $utente = $_SESSION['utente'] ?? null;
        if (!$utente) {
            ResponseHelper::error('Devi effettuare il login', 401);
            return;
        }
        if (!$this->repository->annullaPrenotazione($id, $utente['idutente'])) {
            ResponseHelper::error('Prenotazione non annullabile', 409);
            return;
        }
        ResponseHelper::json(['ok' => true], 201);
    }
}
