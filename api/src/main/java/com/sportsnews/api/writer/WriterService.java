package com.sportsnews.api.writer;

import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sportsnews.api.common.NotFoundException;
import com.sportsnews.api.common.PageResponse;
import com.sportsnews.api.news.NewsRepository;

@Service
public class WriterService {

    private final WriterRepository writers;
    private final NewsRepository news;

    public WriterService(WriterRepository writers, NewsRepository news) {
        this.writers = writers;
        this.news = news;
    }

    @Transactional(readOnly = true)
    public List<WriterResponse> list() {
        return writers.findAllByOrderByNameAsc(PageRequest.of(0, 200)).map(WriterResponse::from).getContent();
    }

    @Transactional(readOnly = true)
    public PageResponse<WriterResponse> page(int page, int size) {
        return PageResponse.of(writers.findAllByOrderByNameAsc(PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, 50))),
                WriterResponse::from);
    }

    @Transactional(readOnly = true)
    public WriterResponse get(Long id) {
        return WriterResponse.from(find(id));
    }

    @Transactional
    public WriterResponse create(WriterRequest request) {
        Writer writer = new Writer();
        apply(writer, request);
        return WriterResponse.from(writers.save(writer));
    }

    @Transactional
    public WriterResponse update(Long id, WriterRequest request) {
        Writer writer = find(id);
        apply(writer, request);
        return WriterResponse.from(writer);
    }

    @Transactional
    public void delete(Long id) {
        if (news.existsByWriterId(id)) throw new IllegalStateException("WRITER_IN_USE");
        find(id).setDeleted(true);
    }

    public Writer find(Long id) {
        return writers.findById(id).orElseThrow(() -> new NotFoundException("WRITER_NOT_FOUND"));
    }

    private void apply(Writer writer, WriterRequest request) {
        writer.setName(request.name().trim());
        writer.setBio(blankToNull(request.bio()));
        writer.setPhotoUrl(blankToNull(request.photoUrl()));
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
