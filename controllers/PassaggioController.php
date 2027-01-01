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

}
