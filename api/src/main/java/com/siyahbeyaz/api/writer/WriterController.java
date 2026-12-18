package com.siyahbeyaz.api.writer;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/writers")
public class WriterController {

    private final WriterService writers;

    public WriterController(WriterService writers) {
        this.writers = writers;
    }

    @GetMapping
    public List<WriterResponse> list() {
        return writers.list();
    }

    @GetMapping("/{id}")
    public WriterResponse get(@PathVariable Long id) {
        return writers.get(id);
    }
}
