<?php
class PassaggioRepository {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    public function cerca($partenza, $data) {
        $stmt = $this->db->prepare(
            'SELECT p.idpassaggio, p.partenza, p.data, p.ora, p.ritrovo, p.note,
                    u.nome AS autista,
                    p.posti - (SELECT COUNT(*) FROM prenotazione pr
                                WHERE pr.passaggio = p.idpassaggio) AS posti_liberi
            FROM passaggio p
            JOIN utente u ON u.idutente = p.autista
            WHERE p.partenza = ? AND (? IS NULL OR p.data = ?) AND p.data >= CURDATE()
                    AND p.rimosso = 0 AND u.attivo = 1
            HAVING posti_liberi > 0
            ORDER BY p.data, p.ora'
        );
        $stmt->bind_param('sss', $partenza, $data, $data);
        $stmt->execute();
        return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    }
    

    public function tratteFrequenti() {
        $result = $this->db->query(
            'SELECT idtratta, partenza
            FROM tratta
            ORDER BY ordine'
        );

        return $result->fetch_all(MYSQLI_ASSOC);
    }

    public function inserisci($partenza, $data, $ora, $ritrovo, $posti, $note, $autista) {
        $stmt = $this->db->prepare(
            'INSERT INTO passaggio (partenza, data, ora, ritrovo, posti, note, autista)
            VALUES (?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->bind_param('ssssisi', $partenza, $data, $ora, $ritrovo, $posti, $note, $autista);
        $stmt->execute();
        return $this->db->insert_id;
    }

    public function trova($id) {
        $stmt = $this->db->prepare(
            'SELECT p.idpassaggio, p.partenza, p.data, p.ora, p.ritrovo, p.note,
                    u.nome AS autista,
                    p.posti - (SELECT COUNT(*) FROM prenotazione pr
                            WHERE pr.passaggio = p.idpassaggio) AS posti_liberi
            FROM passaggio p
            JOIN utente u ON u.idutente = p.autista
            WHERE p.idpassaggio = ? AND p.rimosso = 0 AND u.attivo = 1'
        );
        $stmt->bind_param('i', $id);
        $stmt->execute();
        return $stmt->get_result()->fetch_assoc();
    }

    public function prenota($id, $utente) {
        $this->db->begin_transaction();

        // FOR UPDATE blocca il passaggio fino al commit
        $stmt = $this->db->prepare(
            'SELECT autista, posti FROM passaggio
            WHERE idpassaggio = ? AND rimosso = 0 AND TIMESTAMP(data, ora) > NOW()
            FOR UPDATE'
        );
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $p = $stmt->get_result()->fetch_assoc();

        $stmt = $this->db->prepare('SELECT utente FROM prenotazione WHERE passaggio = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $prenotati = array_column($stmt->get_result()->fetch_all(MYSQLI_ASSOC), 'utente');

        $errore = null;
        if (!$p) $errore = 'Passaggio non disponibile';
        else if ($p['autista'] == $utente) $errore = 'Non puoi prenotare il tuo passaggio';
        else if (in_array($utente, $prenotati)) $errore = 'Hai già prenotato questo passaggio';
        else if (count($prenotati) >= $p['posti']) $errore = 'Posti esauriti';
        else {
            $stmt = $this->db->prepare('INSERT INTO prenotazione (passaggio, utente) VALUES (?, ?)');
            $stmt->bind_param('ii', $id, $utente);
            $stmt->execute();
        }

        $this->db->commit();
        return $errore;
    }

    public function segnala($passaggio, $utente, $motivo) {
        $stmt = $this->db->prepare(
            'INSERT INTO segnalazione (passaggio, utente, motivo) VALUES (?, ?, ?)'
        );
        $stmt->bind_param('iis', $passaggio, $utente, $motivo);
        $stmt->execute();
    }

    public function prenotazioni($utente) {
        $stmt = $this->db->prepare(
            'SELECT p.idpassaggio, p.partenza, p.data, p.ora, p.ritrovo, u.nome AS autista
            FROM prenotazione pr
            JOIN passaggio p ON p.idpassaggio = pr.passaggio
            JOIN utente u ON u.idutente = p.autista
            WHERE pr.utente = ? AND p.rimosso = 0 AND u.attivo = 1
            ORDER BY p.data, p.ora'
        );
        $stmt->bind_param('i', $utente);
        $stmt->execute();
        return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    }

    public function annullaPrenotazione($idpassaggio, $utente) {
        $stmt = $this->db->prepare(
            'DELETE pr FROM prenotazione pr
            JOIN passaggio p ON p.idpassaggio = pr.passaggio
            WHERE pr.passaggio = ? AND pr.utente = ? AND TIMESTAMP(p.data, p.ora) > NOW()'
        );
        $stmt->bind_param('ii', $idpassaggio, $utente);
        $stmt->execute();
        return $stmt->affected_rows > 0;
    }

}
