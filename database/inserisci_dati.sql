USE `carpooling`;

-- Password di tutti gli account di prova: pass2025 (salvata come hash)
INSERT INTO utente (idutente, email, password, nome, ruolo) VALUES
(1, 'studente@demo.it', '$2y$10$oMgqIPoCiLmICnppLTWv..YoZ7SWnJDtvp5qA5NEdsdnShqUiqRLW', 'Mario Rossi', 'studente'),
(2, 'autista@demo.it', '$2y$10$oMgqIPoCiLmICnppLTWv..YoZ7SWnJDtvp5qA5NEdsdnShqUiqRLW', 'Giulia Bianchi', 'studente'),
(3, 'gestore@demo.it', '$2y$10$oMgqIPoCiLmICnppLTWv..YoZ7SWnJDtvp5qA5NEdsdnShqUiqRLW', 'Sara Verdi', 'admin');

-- Date relative a oggi, così i passaggi di prova risultano futuri
INSERT INTO passaggio (idpassaggio, partenza, data, ora, ritrovo, posti, note, autista) VALUES
(1, 'Bologna', CURDATE() + INTERVAL 1 DAY, '07:30', 'Stazione Centrale', 3, 'Parto puntuale', 2),
(2, 'Forlì',   CURDATE() + INTERVAL 1 DAY, '08:00', 'Stazione FS', 4, NULL, 2),
(3, 'Rimini',  CURDATE() + INTERVAL 2 DAY, '07:45', 'Piazzale Cesare Battisti', 1, NULL, 2),
(4, 'Faenza',  CURDATE() + INTERVAL 3 DAY, '08:15', 'Stazione FS', 2, NULL, 1),
(5, 'Bologna', CURDATE() - INTERVAL 1 DAY, '07:30', 'Stazione Centrale', 3, 'Passaggio passato', 2);

-- Il passaggio 3 è pieno: non deve comparire nella ricerca
INSERT INTO prenotazione (passaggio, utente) VALUES (1, 1), (3, 1);

INSERT INTO tratta (partenza, ordine) VALUES
('Bologna', 1), ('Forlì', 2), ('Rimini', 3), ('Faenza', 4), ('Ravenna', 5), ('Imola', 6);

INSERT INTO segnalazione (passaggio, utente, motivo) VALUES
(2, 1, 'Punto di ritrovo poco chiaro');