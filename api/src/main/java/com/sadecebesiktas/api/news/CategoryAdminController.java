package com.sadecebesiktas.api.news;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/manage/categories")
public class CategoryAdminController {

    private final CategoryService categories;

    public CategoryAdminController(CategoryService categories) {
        this.categories = categories;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('CATEGORIES_READ')")
    public List<CategoryForm> list() {
        return categories.listForms();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('CATEGORIES_READ')")
    public CategoryForm get(@PathVariable Long id) {
        return categories.get(id);
    }

    @PostMapping
    @PreAuthorize("hasAuthority('CATEGORIES_ADD')")
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryForm create(@Valid @RequestBody CategoryRequest request) {
        return categories.create(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('CATEGORIES_EDIT')")
    public CategoryForm update(@PathVariable Long id, @Valid @RequestBody CategoryRequest request) {
        return categories.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('CATEGORIES_DELETE')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        categories.delete(id);
    }
}
