<?php
class AuthRepository {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    public function authenticate($email, $password) {
        $stmt = $this->db->prepare(
            'SELECT idutente, email, password, nome, ruolo
            FROM utente WHERE email = ? AND attivo = 1'
        );
        $stmt->bind_param('s', $email);
        $stmt->execute();
        $utente = $stmt->get_result()->fetch_assoc();

        if (!$utente || !password_verify($password, $utente['password'])) {
            return null;
        }

        unset($utente['password']);
        return $utente;
    }
}
