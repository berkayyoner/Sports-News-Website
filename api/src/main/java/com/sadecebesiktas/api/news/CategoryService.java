package com.sadecebesiktas.api.news;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sadecebesiktas.api.common.NotFoundException;

@Service
public class CategoryService {

    private final CategoryRepository categories;

    public CategoryService(CategoryRepository categories) {
        this.categories = categories;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> list(Language language) {
        return categories.findAllByOrderByIdAsc().stream()
                .map(c -> CategoryResponse.from(c, language))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CategoryForm> listForms() {
        return categories.findAllByOrderByIdAsc().stream().map(CategoryForm::from).toList();
    }

    @Transactional(readOnly = true)
    public CategoryForm get(Long id) {
        return CategoryForm.from(find(id));
    }

    @Transactional
    public CategoryForm create(CategoryRequest request) {
        if (categories.existsBySlug(request.slug())) throw new IllegalArgumentException("SLUG_TAKEN");
        Category category = new Category();
        apply(category, request);
        return CategoryForm.from(categories.save(category));
    }

    @Transactional
    public CategoryForm update(Long id, CategoryRequest request) {
        Category category = find(id);
        if (!category.getSlug().equals(request.slug()) && categories.existsBySlug(request.slug())) {
            throw new IllegalArgumentException("SLUG_TAKEN");
        }
        apply(category, request);
        return CategoryForm.from(category);
    }

    @Transactional
    public void delete(Long id) {
        Category category = find(id);
        category.setDeleted(true);
        // free the slug so a new category can use it again
        category.setSlug(category.getSlug() + "~" + category.getId());
    }

    Category find(Long id) {
        return categories.findById(id).orElseThrow(() -> new NotFoundException("CATEGORY_NOT_FOUND"));
    }

    private void apply(Category category, CategoryRequest request) {
        Translations.check(request.names(), CategoryName::language);
        category.setSlug(request.slug());
        category.getTranslations().clear();
        request.names().forEach(n -> category.getTranslations().add(new CategoryTranslation(n.language(), n.name().trim())));
    }
}
