package com.sadecebesiktas.api.seed;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Set;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.sadecebesiktas.api.match.Match;
import com.sadecebesiktas.api.match.MatchRepository;
import com.sadecebesiktas.api.match.Team;
import com.sadecebesiktas.api.match.TeamRepository;
import com.sadecebesiktas.api.news.Category;
import com.sadecebesiktas.api.news.CategoryRepository;
import com.sadecebesiktas.api.news.CategoryTranslation;
import com.sadecebesiktas.api.news.Language;
import com.sadecebesiktas.api.news.News;
import com.sadecebesiktas.api.news.NewsRepository;
import com.sadecebesiktas.api.news.NewsStatus;
import com.sadecebesiktas.api.news.NewsTranslation;
import com.sadecebesiktas.api.staff.Permission;
import com.sadecebesiktas.api.staff.PermissionGroup;
import com.sadecebesiktas.api.staff.PermissionGroupRepository;
import com.sadecebesiktas.api.user.Role;
import com.sadecebesiktas.api.user.User;
import com.sadecebesiktas.api.user.UserRepository;

// staff account and sample news for the in-memory local database, never runs in production
@Component
@Profile("local")
public class LocalSeed implements ApplicationRunner {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final CategoryRepository categories;
    private final NewsRepository news;
    private final PermissionGroupRepository groups;
    private final TeamRepository teams;
    private final MatchRepository matches;

    @Value("${app.seed.editor-email}")
    private String editorEmail;

    @Value("${app.seed.editor-password}")
    private String editorPassword;

    public LocalSeed(UserRepository users, PasswordEncoder encoder, CategoryRepository categories, NewsRepository news,
            PermissionGroupRepository groups, TeamRepository teams, MatchRepository matches) {
        this.users = users;
        this.encoder = encoder;
        this.categories = categories;
        this.news = news;
        this.groups = groups;
        this.teams = teams;
        this.matches = matches;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        User editor = users.findByEmailIgnoreCase(editorEmail).orElseGet(this::createEditor);
        if (categories.count() == 0) seedNews(editor.getId());
        if (teams.count() == 0) seedMatches();
    }

    private User createEditor() {
        PermissionGroup editors = new PermissionGroup();
        editors.setName("Editörler");
        editors.setPermissions(Set.of(
                Permission.NEWS_READ, Permission.NEWS_ADD, Permission.NEWS_EDIT, Permission.NEWS_DELETE,
                Permission.CATEGORIES_READ));
        groups.save(editors);

        User editor = new User();
        editor.setFullName("Yerel Editör");
        editor.setEmail(editorEmail);
        editor.setPasswordHash(encoder.encode(editorPassword));
        editor.setRole(Role.PERSONNEL);
        editor.getGroups().add(editors);
        return users.save(editor);
    }

    private void seedNews(Long authorId) {
        Category football = category("futbol", "Futbol", "Football");
        Category basketball = category("basketbol", "Basketbol", "Basketball");
        Category transfer = category("transfer", "Transfer", "Transfers");
        Category club = category("kulup", "Kulüp", "Club");

        List<SampleNews> samples = List.of(
                new SampleNews(football, true,
                        "Beşiktaş derbide sahadan galip ayrıldı",
                        "Siyah-beyazlılar evinde oynanan derbide üç puanı iki golle aldı.",
                        "Tüpraş Stadyumu'nda oynanan derbide Beşiktaş, ilk yarıda bulduğu golün ardından ikinci yarıda farkı ikiye çıkardı. Taraftarlar maç boyunca takımını yalnız bırakmadı.",
                        "Besiktas win the derby",
                        "The black and whites took all three points at home with two goals.",
                        "Besiktas opened the scoring in the first half at Tupras Stadium and doubled the lead after the break. The fans backed the team for the whole ninety minutes."),
                new SampleNews(basketball, true,
                        "Beşiktaş Basketbol Avrupa'da tur atladı",
                        "Potadaki temsilcimiz rövanşta da kazanarak bir üst tura yükseldi.",
                        "Beşiktaş Basketbol, deplasmandaki ilk maçın ardından evindeki rövanşı da kazanarak Avrupa kupasında adını bir üst tura yazdırdı. Takım son çeyrekte savunmada fark yarattı.",
                        "Besiktas Basketball advance in Europe",
                        "The team won the return leg as well and moved on to the next round.",
                        "After the away win, Besiktas Basketball also won the return leg at home and reached the next round of the European cup. Defence in the last quarter made the difference."),
                new SampleNews(club, true,
                        "Kulüpten taraftarlara yeni sezon kombine duyurusu",
                        "Yeni sezon kombineleri önümüzdeki hafta satışa çıkıyor.",
                        "Beşiktaş, yeni sezon kombine satışlarının önümüzdeki hafta başlayacağını duyurdu. Satışlar önce mevcut kombine sahiplerine, ardından tüm taraftarlara açılacak.",
                        "Season tickets for the new season",
                        "Season tickets go on sale next week.",
                        "Besiktas announced that season tickets for the new season go on sale next week, first for current holders and then for all fans."),
                new SampleNews(transfer, false,
                        "Orta saha için transfer görüşmeleri sürüyor",
                        "Teknik heyet ara transfer döneminde orta sahaya takviye istiyor.",
                        "Teknik heyetin raporu doğrultusunda yönetim, ara transfer döneminde orta saha için görüşmelere başladı. Kulüp, resmi açıklamanın anlaşma sağlandığında yapılacağını belirtti.",
                        "Talks continue for a new midfielder",
                        "The coaching staff wants a midfielder in the winter window.",
                        "Following the coaching staff's report, the board started talks for a midfielder in the winter window. The club said an official statement will follow once a deal is done."),
                new SampleNews(football, false,
                        "Kartal deplasmandan bir puanla döndü",
                        "Zorlu deplasmanda karşılaşma berabere sona erdi.",
                        "Beşiktaş, ligin zorlu deplasmanlarından birinde rakibiyle 1-1 berabere kaldı. Takım ikinci yarıda baskıyı artırsa da galibiyet golünü bulamadı.",
                        "A point away from home",
                        "The difficult away game ended in a draw.",
                        "Besiktas drew 1-1 in one of the toughest away games of the league. The team pushed in the second half but could not find a winner."),
                new SampleNews(football, false,
                        "Altyapıdan A takıma yeni isimler",
                        "Genç oyuncular hazırlık kampında A takımla çalışıyor.",
                        "Altyapıda gösterdikleri performansla dikkat çeken genç oyuncular, devre arası kampında A takımla birlikte çalışmaya başladı.",
                        "Academy players join the first team",
                        "Young players are training with the first team at the winter camp.",
                        "Young players who stood out in the academy started training with the first team at the winter camp."),
                new SampleNews(basketball, false,
                        "Potada derbi haftası",
                        "Beşiktaş Basketbol hafta sonu derbiye çıkıyor.",
                        "Beşiktaş Basketbol, hafta sonu oynanacak derbi öncesi son hazırlıklarını yaptı. Biletlerin büyük bölümü satıldı.",
                        "Derby week for the basketball team",
                        "Besiktas Basketball play the derby this weekend.",
                        "Besiktas Basketball finished preparing for the weekend derby. Most of the tickets are already sold."));

        Instant now = Instant.now();
        for (int i = 0; i < samples.size(); i++) {
            SampleNews sample = samples.get(i);
            News item = new News();
            item.setCategory(sample.category());
            item.setStatus(NewsStatus.PUBLISHED);
            item.setPublishedAt(now.minus(Duration.ofHours(10L * i)));
            item.setAuthorId(authorId);
            item.setPinOrder(sample.pinned() ? i + 1 : null);
            item.getTranslations().add(new NewsTranslation(Language.TR, sample.trTitle(), sample.trSummary(), sample.trContent()));
            item.getTranslations().add(new NewsTranslation(Language.EN, sample.enTitle(), sample.enSummary(), sample.enContent()));
            news.save(item);
        }
    }

    // a few fixtures around today so the homepage calendar is never empty
    private void seedMatches() {
        Team besiktas = team("Beşiktaş");
        Team galatasaray = team("Galatasaray");
        Team fenerbahce = team("Fenerbahçe");
        Team trabzonspor = team("Trabzonspor");
        Team samsunspor = team("Samsunspor");

        LocalDate today = LocalDate.now(ZoneId.of("Europe/Istanbul"));
        match(besiktas, trabzonspor, today.minusDays(9), "Süper Lig", "Tüpraş Stadyumu");
        match(galatasaray, besiktas, today.minusDays(2), "Süper Lig", "RAMS Park");
        match(besiktas, samsunspor, today.plusDays(4), "Türkiye Kupası", "Tüpraş Stadyumu");
        match(besiktas, fenerbahce, today.plusDays(11), "Süper Lig", "Tüpraş Stadyumu");
        match(trabzonspor, besiktas, today.plusDays(25), "Süper Lig", "Papara Park");
    }

    private Team team(String name) {
        Team team = new Team();
        team.setName(name);
        return teams.save(team);
    }

    private void match(Team home, Team away, LocalDate day, String competition, String stadium) {
        Match match = new Match();
        match.setHomeTeam(home);
        match.setAwayTeam(away);
        match.setKickoff(day.atTime(LocalTime.of(20, 0)));
        match.setCompetition(competition);
        match.setStadium(stadium);
        matches.save(match);
    }

    private Category category(String slug, String tr, String en) {
        Category category = new Category();
        category.setSlug(slug);
        category.getTranslations().add(new CategoryTranslation(Language.TR, tr));
        category.getTranslations().add(new CategoryTranslation(Language.EN, en));
        return categories.save(category);
    }

    private record SampleNews(Category category, boolean pinned,
            String trTitle, String trSummary, String trContent,
            String enTitle, String enSummary, String enContent) {
    }
}
