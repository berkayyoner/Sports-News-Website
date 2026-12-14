package com.sadecebesiktas.api.news;

import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/**
 * Keeps a small "news" index in Elasticsearch and searches it. Only switched on
 * when app.search.elasticsearch is true (production); otherwise the database
 * query in NewsRepository is used. Text is folded with SearchText before it is
 * stored, so the default analyzer is enough and no custom mapping is needed.
 */
@Component
@ConditionalOnProperty(name = "app.search.elasticsearch", havingValue = "true")
public class ElasticNewsIndex {

    private static final Logger log = LoggerFactory.getLogger(ElasticNewsIndex.class);

    public record Hits(List<Long> ids, long total) {
    }

    private final RestClient client;
    private final NewsRepository news;

    public ElasticNewsIndex(@Value("${app.search.elasticsearch-url}") String url, NewsRepository news) {
        this.client = RestClient.builder().baseUrl(url).build();
        this.news = news;
    }

    // the index is only a copy, so it is rebuilt from the database on every start
    @EventListener(ApplicationReadyEvent.class)
    @Transactional(readOnly = true)
    public void reindex() {
        try {
            news.findByStatus(NewsStatus.PUBLISHED).forEach(this::put);
            log.info("Search index rebuilt");
        } catch (RestClientException e) {
            log.warn("Could not rebuild the search index: {}", e.getMessage());
        }
    }

    public void update(News item) {
        try {
            if (item.isPublished() && !item.isDeleted()) {
                put(item);
            } else {
                client.delete().uri("/news/_doc/{id}", item.getId()).retrieve().toBodilessEntity();
            }
        } catch (RestClientException e) {
            // a missing document on delete lands here too, nothing to do about it
            log.warn("Search index not updated for news {}: {}", item.getId(), e.getMessage());
        }
    }

    @SuppressWarnings("unchecked")
    public Hits search(String query, int page, int size) {
        Map<String, Object> body = Map.of(
                "from", page * size,
                "size", size,
                "_source", false,
                "query", Map.of("match_bool_prefix", Map.of("text", Map.of("query", query, "operator", "and"))),
                "sort", List.of("_score", Map.of("publishedAt", "desc")));

        Map<String, Object> response = client.post().uri("/news/_search").body(body).retrieve().body(Map.class);
        Map<String, Object> hits = (Map<String, Object>) response.get("hits");
        long total = ((Number) ((Map<String, Object>) hits.get("total")).get("value")).longValue();
        List<Long> ids = ((List<Map<String, Object>>) hits.get("hits")).stream()
                .map(h -> Long.valueOf((String) h.get("_id")))
                .toList();
        return new Hits(ids, total);
    }

    private void put(News item) {
        String text = String.join(" ", item.getTranslations().stream().map(NewsTranslation::getSearchText).toList());
        Map<String, Object> doc = Map.of("text", text, "publishedAt", item.getPublishedAt().toEpochMilli());
        client.put().uri("/news/_doc/{id}", item.getId()).body(doc).retrieve().toBodilessEntity();
    }
}
