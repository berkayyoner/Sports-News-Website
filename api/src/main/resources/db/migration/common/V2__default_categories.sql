-- Categories every installation starts with. Staff can add more from the panel.
insert into categories (slug, deleted, created_at, updated_at) values ('olusum', 0, current_timestamp, current_timestamp);
insert into categories (slug, deleted, created_at, updated_at) values ('etkinlikler', 0, current_timestamp, current_timestamp);
insert into categories (slug, deleted, created_at, updated_at) values ('futbol', 0, current_timestamp, current_timestamp);
insert into categories (slug, deleted, created_at, updated_at) values ('basketbol', 0, current_timestamp, current_timestamp);
insert into categories (slug, deleted, created_at, updated_at) values ('voleybol', 0, current_timestamp, current_timestamp);
insert into categories (slug, deleted, created_at, updated_at) values ('diger-branslar', 0, current_timestamp, current_timestamp);

insert into category_translations (category_id, language, name) select id, 'TR', 'Oluşum' from categories where slug = 'olusum';
insert into category_translations (category_id, language, name) select id, 'EN', 'Association' from categories where slug = 'olusum';
insert into category_translations (category_id, language, name) select id, 'TR', 'Etkinlikler' from categories where slug = 'etkinlikler';
insert into category_translations (category_id, language, name) select id, 'EN', 'Events' from categories where slug = 'etkinlikler';
insert into category_translations (category_id, language, name) select id, 'TR', 'Futbol' from categories where slug = 'futbol';
insert into category_translations (category_id, language, name) select id, 'EN', 'Football' from categories where slug = 'futbol';
insert into category_translations (category_id, language, name) select id, 'TR', 'Basketbol' from categories where slug = 'basketbol';
insert into category_translations (category_id, language, name) select id, 'EN', 'Basketball' from categories where slug = 'basketbol';
insert into category_translations (category_id, language, name) select id, 'TR', 'Voleybol' from categories where slug = 'voleybol';
insert into category_translations (category_id, language, name) select id, 'EN', 'Volleyball' from categories where slug = 'voleybol';
insert into category_translations (category_id, language, name) select id, 'TR', 'Diğer Branşlar' from categories where slug = 'diger-branslar';
insert into category_translations (category_id, language, name) select id, 'EN', 'Other Sports' from categories where slug = 'diger-branslar';
