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
            WHERE p.partenza = ? AND p.data = ? AND p.data >= CURDATE()
                    AND p.rimosso = 0 AND u.attivo = 1
            HAVING posti_liberi > 0
            ORDER BY p.ora'
        );
        $stmt->bind_param('ss', $partenza, $data);
        $stmt->execute();
        return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    }
    
}
