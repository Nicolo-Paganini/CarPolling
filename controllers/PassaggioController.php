<?php
class PassaggioController {
    private $repository;

    public function __construct($repository) {
        $this->repository = $repository;
    }

    public function cerca() {
        ResponserHelper::json($this->repository->cerca());
    }

}
