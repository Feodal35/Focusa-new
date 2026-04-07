import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'tr' | 'en' | 'de' | 'es';

interface Translations {
  [key: string]: {
    [key in Language]: string;
  };
}

export const translations: Translations = {
  // Navigation
  nav_focus: { tr: 'Odak', en: 'Focus', de: 'Fokus', es: 'Enfoque' },
  nav_tasks: { tr: 'Görevler', en: 'Tasks', de: 'Aufgaben', es: 'Tareas' },
  nav_goals: { tr: 'Hedefler', en: 'Goals', de: 'Ziele', es: 'Objetivos' },
  nav_decisions: { tr: 'Karar Ver', en: 'Decide', de: 'Entscheiden', es: 'Decidir' },
  nav_history: { tr: 'Geçmiş', en: 'History', de: 'Verlauf', es: 'Historial' },
  nav_settings: { tr: 'Ayarlar', en: 'Settings', de: 'Einstellungen', es: 'Ajustes' },

  // Dashboard
  dash_title: { tr: 'Bugün Ne Yapıyoruz?', en: "What's the Plan Today?", de: 'Was machen wir heute?', es: '¿Qué hacemos hoy?' },
  dash_subtitle: { tr: 'AI senin için en kritik adımı seçti.', en: 'AI selected the most critical step for you.', de: 'KI hat den wichtigsten Schritt für dich ausgewählt.', es: 'La IA seleccionó el paso más crítico para ti.' },
  dash_level: { tr: 'SEVİYE', en: 'LEVEL', de: 'LEVEL', es: 'NIVEL' },
  dash_streak: { tr: 'SERİ', en: 'STREAK', de: 'STREAK', es: 'RACHA' },
  dash_total: { tr: 'TOPLAM', en: 'TOTAL', de: 'GESAMT', es: 'TOTAL' },
  dash_this_week: { tr: 'BU HAFTA', en: 'THIS WEEK', de: 'DIESE WOCHE', es: 'ESTA SEMANA' },
  dash_live_pressure: { tr: 'Canlı Baskı', en: 'Live Pressure', de: 'Live-Druck', es: 'Presión en Vivo' },
  dash_weekly_progress: { tr: 'Haftalık İlerleme', en: 'Weekly Progress', de: 'Wöchentlicher Fortschritt', es: 'Progreso Semanal' },
  dash_gen_status_analyzing: { tr: 'Görevleriniz analiz ediliyor...', en: 'Analyzing your tasks...', de: 'Aufgaben werden analysiert...', es: 'Analizando tus tareas...' },
  dash_gen_status_ai_deciding: { tr: 'AI senin için en sert kararı veriyor...', en: 'AI is making the tough call for you...', de: 'KI trifft die harte Entscheidung für dich...', es: 'La IA está tomando la decisión difícil por ti...' },
  dash_gen_status_saving: { tr: 'Karar kaydediliyor...', en: 'Saving decision...', de: 'Entscheidung wird gespeichert...', es: 'Guardando decisión...' },
  dash_complete_button: { tr: 'Görevi Tamamladım', en: 'Task Completed', de: 'Aufgabe erledigt', es: 'Tarea completada' },
  dash_start_button: { tr: 'Odaklanmaya Başla', en: 'Start Focusing', de: 'Fokus starten', es: 'Empezar a enfocar' },
  dash_didnt_do: { tr: 'Yapmadım', en: "Didn't do it", de: 'Nicht gemacht', es: 'No lo hice' },
  dash_change: { tr: 'Değiştir', en: 'Change', de: 'Ändern', es: 'Cambiar' },
  dash_hard_mode_active: { tr: 'Zor Mod Aktif', en: 'Hard Mode Active', de: 'Hardcore-Modus aktiv', es: 'Modo Hardcore activo' },
  dash_ai_suggestion: { tr: 'AI Önerisi', en: 'AI Suggestion', de: 'KI-Vorschlag', es: 'Sugerencia de IA' },
  dash_why_this: { tr: 'Neden Bu?', en: 'Why This?', de: 'Warum das?', es: '¿Por qué esto?' },
  dash_how_to: { tr: 'Nasıl Yapılır?', en: 'How to do it?', de: 'Wie macht man das?', es: '¿Cómo hacerlo?' },
  dash_daily_motivation: { tr: 'Günlük Motivasyon', en: 'Daily Motivation', de: 'Tägliche Motivation', es: 'Motivación Diaria' },
  dash_critical_shortcut: { tr: 'Kritik Kısayol', en: 'Critical Shortcut', de: 'Kritische Abkürzung', es: 'Atajo Crítico' },
  dash_suggested_tools: { tr: 'Önerilen Araçlar', en: 'Suggested Tools', de: 'Vorgeschlagene Tools', es: 'Herramientas Sugeridas' },
  dash_completed_title: { tr: 'Bugünkü Görev Tamamlandı!', en: "Today's Task Completed!", de: 'Heutige Aufgabe erledigt!', es: '¡Tarea de hoy completada!' },
  dash_hard_mode_active_msg: { tr: 'Zor mod aktif. Görevden kaçamazsın.', en: "Hard mode active. You can't escape the task.", de: 'Hardcore-Modus aktiv. Du kannst der Aufgabe nicht entkommen.', es: 'Modo Hardcore activo. No puedes escapar de la tarea.' },
  dash_new_focus_button: { tr: 'Yeni Bir Odak Belirle (Daha Fazlasını Yap)', en: 'Set a New Focus (Do More)', de: 'Neuen Fokus setzen (Mehr tun)', es: 'Establecer un nuevo enfoque (Hacer más)' },
  dash_setting_focus_title: { tr: 'Günün Odağı Belirleniyor', en: "Setting Today's Focus", de: 'Heutiger Fokus wird festgelegt', es: 'Estableciendo el enfoque de hoy' },
  dash_ai_analyzing_msg: { tr: 'AI görevlerini ve hedeflerini analiz ediyor...', en: 'AI is analyzing your tasks and goals...', de: 'KI analysiert deine Aufgaben und Ziele...', es: 'La IA está analizando tus tareas y objetivos...' },
  dash_ai_turn_title: { tr: "Karar Verme Sırası AI'da", en: "It's AI's Turn to Decide", de: 'Die KI ist an der Reihe zu entscheiden', es: 'Es el turno de la IA para decidir' },
  dash_ai_turn_msg: { tr: 'Görevlerini ve hedeflerini analiz edip senin için en doğru kararı vereceğiz.', en: 'We will analyze your tasks and goals and make the right decision for you.', de: 'Wir werden deine Aufgaben und Ziele analysieren und die richtige Entscheidung für dich treffen.', es: 'Analizaremos tus tareas y objetivos y tomaremos la decisión correcta para ti.' },
  dash_set_my_focus_button: { tr: 'Odağımı Belirle', en: 'Set My Focus', de: 'Meinen Fokus setzen', es: 'Establecer mi enfoque' },
  dash_are_you_sure: { tr: 'Emin misin?', en: 'Are you sure?', de: 'Bist du sicher?', es: '¿Estás seguro?' },
  dash_override_msg: { tr: 'Bu görev en yüksek etkiye sahip. Değiştirmek istediğine emin misin?', en: 'This task has the highest impact. Are you sure you want to change it?', de: 'Diese Aufgabe hat den größten Einfluss. Bist du sicher, dass du sie ändern möchtest?', es: 'Esta tarea tiene el mayor impacto. ¿Estás seguro de que quieres cambiarla?' },
  dash_yes_change: { tr: 'Evet, Değiştir', en: 'Yes, Change', de: 'Ja, ändern', es: 'Sí, cambiar' },
  dash_why_didnt_do: { tr: 'Neden Yapmadın?', en: "Why didn't you do it?", de: 'Warum hast du es nicht getan?', es: '¿Por qué no lo hiciste?' },
  dash_be_honest_msg: { tr: 'Kendine dürüst ol. Bahaneleri AI analiz edecek.', en: 'Be honest with yourself. AI will analyze the excuses.', de: 'Sei ehrlich zu dir selbst. Die KI wird die Ausreden analysieren.', es: 'Sé honesto contigo mismo. La IA analizará las excusas.' },
  dash_write_real_reason: { tr: 'Gerçek nedenini yaz...', en: 'Write the real reason...', de: 'Schreibe den wahren Grund...', es: 'Escribe la razón real...' },
  dash_face_it: { tr: 'Yüzleş', en: 'Face It', de: 'Stell dich dem', es: 'Enfréntalo' },
  dash_skip_anyway: { tr: 'Yine de Atla', en: 'Skip Anyway', de: 'Trotzdem überspringen', es: 'Saltar de todos modos' },
  dash_go_back_do_it: { tr: 'Geri Dön ve Yap', en: 'Go Back and Do It', de: 'Geh zurück und tu es', es: 'Vuelve y hazlo' },
  dash_great_job: { tr: 'Harika İş!', en: 'Great Job!', de: 'Gute Arbeit!', es: '¡Buen trabajo!' },
  dash_how_was_task: { tr: 'Bu görev senin için nasıldı?', en: 'How was this task for you?', de: 'Wie war diese Aufgabe für dich?', es: '¿Cómo fue esta tarea para ti?' },
  dash_easy: { tr: 'Kolay', en: 'Easy', de: 'Einfach', es: 'Fácil' },
  dash_normal: { tr: 'Normal', en: 'Normal', de: 'Normal', es: 'Normal' },
  dash_hard: { tr: 'Zor', en: 'Hard', de: 'Schwer', es: 'Difícil' },
  dash_skip: { tr: 'Geç', en: 'Skip', de: 'Überspringen', es: 'Saltar' },
  dash_tasks_count: { tr: 'Görev', en: 'Tasks', de: 'Aufgaben', es: 'Tareas' },
  dash_days_count: { tr: 'Gün', en: 'Days', de: 'Tage', es: 'Días' },
  dash_active_users_msg: { tr: 'kişi şu an görevini yapıyor', en: 'people are doing their tasks now', de: 'Personen erledigen gerade ihre Aufgaben', es: 'personas están haciendo sus tareas ahora' },
  dash_completion_rate_msg: { tr: 'bugün görevini tamamladı', en: 'completed their task today', de: 'haben heute ihre Aufgabe erledigt', es: 'completaron su tarea hoy' },
  dash_sync_button: { tr: 'Senkronize Et', en: 'Sync', de: 'Synchronisieren', es: 'Sincronizar' },
  dash_success_label: { tr: 'Başarı', en: 'Success', de: 'Erfolg', es: 'Éxito' },
  dash_missed_label: { tr: 'Kayıp', en: 'Missed', de: 'Verpasst', es: 'Perdido' },
  dash_days_label: { tr: 'GÜN', en: 'DAYS', de: 'TAGE', es: 'DÍAS' },
  dash_not_completed_banner: { tr: 'Bugünkü görevini henüz tamamlamadın!', en: "You haven't completed today's task yet!", de: 'Du hast deine heutige Aufgabe noch nicht erledigt!', es: '¡Aún no has completado la tarea de hoy!' },
  dash_streak_reset_warning: { tr: '⚠️ Bugün yapmazsan serin sıfırlanacak!', en: "⚠️ If you don't do it today, your streak will reset!", de: '⚠️ Wenn du es heute nicht tust, wird deine Serie zurückgesetzt!', es: '⚠️ ¡Si no lo haces hoy, tu racha se reiniciará!' },
  
  // Social
  social_title: { tr: 'Sosyal Sistem', en: 'Social System', de: 'Soziales System', es: 'Sistema Social' },
  social_friends_locked: { tr: 'Arkadaş Daveti Kilitli', en: 'Friend Invite Locked', de: 'Freunde einladen gesperrt', es: 'Invitación de Amigos Bloqueada' },
  social_friends_unlock: { tr: 'Level 5 olunca açılır', en: 'Unlocks at Level 5', de: 'Wird ab Level 5 freigeschaltet', es: 'Se desbloquea en el Nivel 5' },
  social_challenges_locked: { tr: 'Meydan Okumalar Kilitli', en: 'Challenges Locked', de: 'Herausforderungen gesperrt', es: 'Desafíos Bloqueados' },
  social_challenges_unlock: { tr: 'Level 7 olunca açılır', en: 'Unlocks at Level 7', de: 'Wird ab Level 7 freigeschaltet', es: 'Se desbloquea en el Nivel 7' },
  social_invite_button: { tr: 'Arkadaşını Davet Et', en: 'Invite a Friend', de: 'Einen Freund einladen', es: 'Invitar a un Amigo' },
  social_challenge_button: { tr: 'Meydan Okuma Başlat', en: 'Start a Challenge', de: 'Eine Herausforderung starten', es: 'Iniciar un Desafío' },
  social_active_challenges: { tr: 'Aktif Meydan Okumalar', en: 'Active Challenges', de: 'Aktive Herausforderungen', es: 'Desafíos Activos' },

  // Configuration
  config_required_title: { tr: 'Yapılandırma Gerekli', en: 'Configuration Required', de: 'Konfiguration erforderlich', es: 'Configuración Requerida' },
  config_api_keys: { tr: '1. API Anahtarları', en: '1. API Keys', de: '1. API-Schlüssel', es: '1. Claves API' },
  config_db_auth: { tr: '2. Veritabanı ve Auth', en: '2. Database & Auth', de: '2. Datenbank & Auth', es: '2. Base de datos y Auth' },
  config_complete_button: { tr: 'Yapılandırmayı Tamamladım, Yenile', en: 'I Completed Configuration, Refresh', de: 'Konfiguration abgeschlossen, Aktualisieren', es: 'Completé la configuración, Actualizar' },
  config_supabase_go: { tr: 'Supabase projenize gidin', en: 'Go to your Supabase project', de: 'Gehe zu deinem Supabase-Projekt', es: 'Ve a tu proyecto de Supabase' },
  config_supabase_api: { tr: 'Project Settings > API', en: 'Project Settings > API', de: 'Projekteinstellungen > API', es: 'Configuración del proyecto > API' },
  config_supabase_copy: { tr: "URL ve anon key'i kopyalayın", en: 'Copy URL and anon key', de: 'URL und Anon-Schlüssel kopieren', es: 'Copiar URL y clave anónima' },
  config_supabase_add: { tr: 'AI Studio Ayarlar menüsüne ekleyin', en: 'Add to AI Studio Settings menu', de: 'Zum AI Studio Einstellungsmenü hinzufügen', es: 'Agregar al menú de configuración de AI Studio' },
  config_supabase_sql: { tr: "Supabase SQL Editor'ü açın", en: 'Open Supabase SQL Editor', de: 'Supabase SQL Editor öffnen', es: 'Abrir el editor SQL de Supabase' },
  config_supabase_run: { tr: "Proje dosyalarındaki SQL'leri çalıştırın", en: 'Run SQLs in project files', de: 'SQLs in Projektdateien ausführen', es: 'Ejecutar SQL en archivos de proyecto' },
  config_supabase_anon: { tr: 'Auth > Providers > Anonymous aktif edin', en: 'Enable Auth > Providers > Anonymous', de: 'Auth > Anbieter > Anonym aktivieren', es: 'Habilitar Auth > Proveedores > Anónimo' },
  config_supabase_rls: { tr: 'RLS politikalarını etkinleştirin', en: 'Enable RLS policies', de: 'RLS-Richtlinien aktivieren', es: 'Habilitar políticas RLS' },

  // Tasks
  tasks_title: { tr: 'Görevler', en: 'Tasks', de: 'Aufgaben', es: 'Tareas' },
  tasks_subtitle: { tr: 'Yapabileceğin her şey burada. AI bunlardan birini seçecek.', en: 'Everything you can do is here. AI will pick one.', de: 'Alles, was du tun kannst, ist hier. KI wird eins auswählen.', es: 'Todo lo que puedes hacer está aquí. La IA elegirá uno.' },
  tasks_placeholder: { tr: 'Ne yapılması gerekiyor?', en: 'What needs to be done?', de: 'Was muss getan werden?', es: '¿Qué hay que hacer?' },
  tasks_add_button: { tr: 'Ekle', en: 'Add', de: 'Hinzufügen', es: 'Agregar' },
  tasks_started_label: { tr: 'Başlandı', en: 'Started', de: 'Gestartet', es: 'Iniciado' },
  tasks_empty_msg: { tr: 'Henüz görev yok. Yukarıdan bir tane ekleyerek başla.', en: 'No tasks yet. Start by adding one above.', de: 'Noch keine Aufgaben. Füge oben eine hinzu.', es: 'Aún no hay tareas. Comienza agregando una arriba.' },

  // Goals
  goals_title: { tr: 'Uzun Vadeli Hedefler', en: 'Long Term Goals', de: 'Langfristige Ziele', es: 'Objetivos a Largo Plazo' },
  goals_subtitle: { tr: 'Neye doğru çalışıyorsun? AI bunları görevleri önceliklendirmek için kullanır.', en: 'What are you working towards? AI uses these to prioritize tasks.', de: 'Worauf arbeitest du hin? KI nutzt dies zur Priorisierung.', es: '¿Hacia qué estás trabajando? La IA usa esto para priorizar tareas.' },
  goals_label_title: { tr: 'Hedef Başlığı', en: 'Goal Title', de: 'Titel des Ziels', es: 'Título del Objetivo' },
  goals_placeholder: { tr: 'örn. React Öğren, Maraton Koş', en: 'e.g. Learn React, Run a Marathon', de: 'z.B. React lernen, einen Marathon laufen', es: 'p. ej. Aprender React, Correr un Maratón' },
  goals_priority_label: { tr: 'Öncelik (1-10)', en: 'Priority (1-10)', de: 'Priorität (1-10)', es: 'Prioridad (1-10)' },
  goals_low: { tr: 'Düşük', en: 'Low', de: 'Niedrig', es: 'Baja' },
  goals_high: { tr: 'Yüksek', en: 'High', de: 'Hoch', es: 'Alta' },
  goals_level: { tr: 'Seviye', en: 'Level', de: 'Stufe', es: 'Nivel' },
  goals_add_button: { tr: 'Hedef Ekle', en: 'Add Goal', de: 'Ziel hinzufügen', es: 'Agregar Objetivo' },
  goals_empty_msg: { tr: "Henüz hedef belirlenmedi. AI'nın sana rehberlik etmesi için ilk hedefini ekle.", en: 'No goals set yet. Add your first goal for AI to guide you.', de: 'Noch keine Ziele gesetzt. Füge dein erstes Ziel hinzu, damit die KI dich leiten kann.', es: 'Aún no se han establecido objetivos. Agrega tu primer objetivo para que la IA te guíe.' },

  // Decisions
  decisions_title: { tr: 'Karar Destek', en: 'Decision Support', de: 'Entscheidungshilfe', es: 'Soporte de Decisiones' },
  decisions_subtitle: { tr: "Takıldın mı? AI'dan doğrudan ve kararlı bir cevap iste.", en: 'Stuck? Ask AI for a direct and decisive answer.', de: 'Festgesteckt? Frage die KI nach einer klaren Antwort.', es: '¿Atascado? Pide a la IA una respuesta directa y decisiva.' },
  decisions_placeholder: { tr: 'Yeni projeye mi başlamalıyım yoksa eskiyi mi bitirmeliyim?', en: 'Should I start a new project or finish the old one?', de: 'Soll ich ein neues Projekt starten oder das alte beenden?', es: '¿Debería empezar un nuevo proyecto o terminar el antiguo?' },
  decisions_previous_title: { tr: 'Önceki Kararlar', en: 'Previous Decisions', de: 'Frühere Entscheidungen', es: 'Decisiones Anteriores' },
  decisions_empty_msg: { tr: 'Henüz karar verilmedi. İlk sorunu yukarıdan sor.', en: 'No decisions made yet. Ask your first question above.', de: 'Noch keine Entscheidungen getroffen. Stelle oben deine erste Frage.', es: 'Aún no se han tomado decisiones. Haz tu primera pregunta arriba.' },

  // History
  history_subtitle: { tr: 'Geçmişteki kararların ve başarıların.', en: 'Your past decisions and achievements.', de: 'Deine vergangenen Entscheidungen und Erfolge.', es: 'Tus decisiones y logros pasados.' },
  history_ai_learning_title: { tr: 'AI Öğrenme Durumu', en: 'AI Learning Status', de: 'KI-Lernstatus', es: 'Estado de Aprendizaje de IA' },
  history_found_easy: { tr: 'Kolay Bulunanlar', en: 'Found Easy', de: 'Als einfach empfunden', es: 'Encontrado Fácil' },
  history_found_normal: { tr: 'Normal Bulunanlar', en: 'Found Normal', de: 'Als normal empfunden', es: 'Encontrado Normal' },
  history_found_hard: { tr: 'Zor Bulunanlar', en: 'Found Hard', de: 'Als schwer empfunden', es: 'Encontrado Difícil' },
  history_ai_msg_balanced: { tr: 'Şu an dengeli bir öğrenme sürecindeyiz.', en: 'We are currently in a balanced learning process.', de: 'Wir befinden uns derzeit in einem ausgewogenen Lernprozess.', es: 'Actualmente estamos en un proceso de aprendizaje equilibrado.' },
  history_ai_msg_too_easy: { tr: 'Çok fazla kolay görev bildirdin, AI yakında vites yükseltecek.', en: 'You reported too many easy tasks, AI will shift gears soon.', de: 'Du hast zu viele einfache Aufgaben gemeldet, die KI wird bald einen Gang hochschalten.', es: 'Informaste demasiadas tareas fáciles, la IA cambiará de marcha pronto.' },
  history_ai_msg_prefix: { tr: 'AI, zorluk geri bildirimlerine göre görevlerin sertlik derecesini otomatik olarak ayarlıyor.', en: 'AI automatically adjusts the difficulty of tasks based on your feedback.', de: 'Die KI passt die Schwierigkeit der Aufgaben automatisch basierend auf deinem Feedback an.', es: 'La IA ajusta automáticamente la dificultad de las tareas según tus comentarios.' },
  history_completed_label: { tr: 'Tamamlandı', en: 'Completed', de: 'Abgeschlossen', es: 'Completado' },
  history_skipped_label: { tr: 'Atlandı', en: 'Skipped', de: 'Übersprungen', es: 'Omitido' },
  history_empty_msg: { tr: 'Henüz bir geçmiş kaydı yok.', en: 'No history records yet.', de: 'Noch keine Verlaufsdaten vorhanden.', es: 'Aún no hay registros de historial.' },

  // Settings
  settings_title: { tr: 'Ayarlar', en: 'Settings', de: 'Einstellungen', es: 'Ajustes' },
  settings_language: { tr: 'Dil Seçeneği', en: 'Language', de: 'Sprache', es: 'Idioma' },
  settings_language_subtitle: { tr: 'Uygulama dilini seçin.', en: 'Choose the application language.', de: 'Wählen Sie die Anwendungssprache.', es: 'Elija el idioma de la aplicación.' },
  settings_personality: { tr: 'AI Kişiliği', en: 'AI Personality', de: 'KI-Persönlichkeit', es: 'Personalidad de IA' },
  settings_personality_subtitle: { tr: 'AI seninle nasıl konuşmalı?', en: 'How should AI talk to you?', de: 'Wie soll die KI mit dir sprechen?', es: '¿Cómo debería hablarte la IA?' },
  settings_personality_footer: { tr: "Seçtiğin kişilik, AI'nın sana verdiği görevlerin tonunu ve motivasyon tarzını doğrudan etkiler. İstediğin zaman değiştirebilirsin.", en: 'The personality you choose directly affects the tone and motivation style of the tasks the AI gives you. You can change it anytime.', de: 'Die gewählte Persönlichkeit beeinflusst direkt den Ton und den Motivationsstil der Aufgaben, die die KI Ihnen gibt. Sie können sie jederzeit ändern.', es: 'La personalidad que elija afecta directamente el tono y el estilo de motivación de las tareas que le asigna la IA. Puede cambiarla en cualquier momento.' },
  settings_hardcore: { tr: 'Zor Mod (Hardcore)', en: 'Hardcore Mode', de: 'Hardcore-Modus', es: 'Modo Hardcore' },
  settings_hardcore_subtitle: { tr: 'Bahaneleri ortadan kaldır. Kaçış yok.', en: 'Eliminate excuses. No escape.', de: 'Eliminieren Sie Ausreden. Kein Entkommen.', es: 'Elimina las excusas. No hay escape.' },
  settings_hardcore_desc: { tr: 'Aktif olduğunda görevleri değiştiremez veya atlayamazsın. AI bahanelerini analiz eder.', en: 'When active, you cannot change or skip tasks. AI analyzes your excuses.', de: 'Wenn aktiv, können Sie Aufgaben nicht ändern oder überspringen. Die KI analysiert Ihre Ausreden.', es: 'Cuando está activo, no puede cambiar ni omitir tareas. La IA analiza sus excusas.' },
  settings_hardcore_active: { tr: 'Aktif', en: 'Active', de: 'Aktiv', es: 'Activo' },
  settings_hardcore_off: { tr: 'Kapalı', en: 'Off', de: 'Aus', es: 'Apagado' },
  settings_data: { tr: 'Veri Yönetimi', en: 'Data Management', de: 'Datenverwaltung', es: 'Gestión de datos' },
  settings_data_subtitle: { tr: 'İstatistiklerini senkronize et veya tüm verilerini temizle.', en: 'Sync your statistics or clear all your data.', de: 'Synchronisieren Sie Ihre Statistiken oder löschen Sie alle Ihre Daten.', es: 'Sincronice sus estadísticas o borre todos sus datos.' },
  settings_sync: { tr: 'Verileri Senkronize Et', en: 'Sync Data', de: 'Daten synchronisieren', es: 'Sincronizar datos' },
  settings_reset: { tr: 'Tüm Verileri Sıfırla', en: 'Reset All Data', de: 'Alle Daten zurücksetzen', es: 'Restablecer todos los datos' },
  settings_reset_confirm_title: { tr: 'Emin misin?', en: 'Are you sure?', de: 'Sind Sie sicher?', es: '¿Está seguro?' },
  settings_reset_confirm_desc: { tr: 'Tüm verilerin kalıcı olarak silinecek. Bu işlem geri alınamaz.', en: 'All your data will be permanently deleted. This action cannot be undone.', de: 'Alle Ihre Daten werden dauerhaft gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.', es: 'Todos sus datos serán eliminados permanentemente. Esta acción no se puede deshacer.' },
  settings_reset_confirm_button: { tr: 'Evet, Her Şeyi Sil', en: 'Yes, Delete Everything', de: 'Ja, alles löschen', es: 'Sí, eliminar todo' },
  settings_branding: { tr: 'Marka ve Logo', en: 'Branding & Logo', de: 'Branding & Logo', es: 'Marca y Logo' },
  settings_branding_subtitle: { tr: 'FocusAI görsel kimliğini buradan inceleyebilir ve indirebilirsiniz.', en: 'View and download the FocusAI visual identity.', de: 'Sehen und laden Sie die visuelle Identität von FocusAI herunter.', es: 'Vea y descargue la identidad visual de FocusAI.' },
  settings_branding_desc: { tr: 'Yüksek çözünürlüklü SVG formatındaki logomuz.', en: 'Our logo in high-resolution SVG format.', de: 'Unser Logo im hochauflösenden SVG-Format.', es: 'Nuestro logo en formato SVG de alta resolución.' },
  settings_copy_svg: { tr: 'SVG Kodunu Kopyala', en: 'Copy SVG Code', de: 'SVG-Code kopieren', es: 'Copiar código SVG' },
  settings_legal: { tr: 'Yasal', en: 'Legal', de: 'Rechtliches', es: 'Legal' },
  settings_privacy_policy: { tr: 'Gizlilik Politikası', en: 'Privacy Policy', de: 'Datenschutzerklärung', es: 'Política de Privacidad' },
  settings_terms_of_service: { tr: 'Kullanım Koşulları', en: 'Terms of Service', de: 'Nutzungsbedingungen', es: 'Términos de Servicio' },
  settings_version: { tr: 'Versiyon', en: 'Version', de: 'Version', es: 'Versión' },

  // Onboarding
  onboarding_lang_title: { tr: 'Dil Seçimi / Language', en: 'Language Selection', de: 'Sprachauswahl', es: 'Selección de Idioma' },
  onboarding_lang_subtitle: { tr: 'Uygulama dilini seçin. / Select application language.', en: 'Select application language.', de: 'Anwendungssprache auswählen.', es: 'Seleccione el idioma de la aplicación.' },
  onboarding_continue: { tr: 'Devam Et', en: 'Continue', de: 'Weiter', es: 'Continuar' },
  onboarding_goals_title: { tr: 'Hedeflerin Neler?', en: 'What are your goals?', de: 'Was sind Ihre Ziele?', es: '¿Cuáles son sus objetivos?' },
  onboarding_goals_subtitle: { tr: 'Uzun vadede neyi başarmak istiyorsun? AI bu hedefleri odağını belirlemek için kullanacak.', en: 'What do you want to achieve in the long run? AI will use these goals to determine your focus.', de: 'Was wollen Sie langfristig erreichen? Die KI wird diese Ziele verwenden, um Ihren Fokus zu bestimmen.', es: '¿Qué quiere lograr a largo plazo? La IA usará estos objetivos para determinar su enfoque.' },
  onboarding_goals_placeholder: { tr: 'örn. Yeni bir dil öğren', en: 'e.g. Learn a new language', de: 'z.B. Eine neue Sprache lernen', es: 'p. ej. Aprender un nuevo idioma' },
  onboarding_goals_add: { tr: 'Ekle', en: 'Add', de: 'Hinzufügen', es: 'Agregar' },
  onboarding_time_title: { tr: 'Zaman Ayırabilir Misin?', en: 'Can You Spare Some Time?', de: 'Haben Sie Zeit?', es: '¿Puede dedicar algo de tiempo?' },
  onboarding_time_subtitle: { tr: 'Günde ortalama kaç saati hedeflerine odaklanmak için ayırabilirsin?', en: 'How many hours on average can you spend focusing on your goals per day?', de: 'Wie viele Stunden können Sie durchschnittlich pro Tag für Ihre Ziele aufwenden?', es: '¿Cuántas horas en promedio puede dedicar a sus objetivos por día?' },
  onboarding_time_hours: { tr: 'SAAT', en: 'HOURS', de: 'STUNDEN', es: 'HORAS' },
  onboarding_obstacle_title: { tr: 'En Büyük Engelin Ne?', en: 'What is your biggest obstacle?', de: 'Was ist Ihr größtes Hindernis?', es: '¿Cuál es su mayor obstáculo?' },
  onboarding_obstacle_subtitle: { tr: 'Seni hedeflerinden alıkoyan en büyük problem hangisi?', en: 'Which is the biggest problem keeping you from your goals?', de: 'Was ist das größte Problem, das Sie von Ihren Zielen abhält?', es: '¿Cuál es el mayor problema que le impide alcanzar sus objetivos?' },
  onboarding_obstacle_procrastination: { tr: 'Erteleme (Procrastination)', en: 'Procrastination', de: 'Aufschieben', es: 'Procrastinación' },
  onboarding_obstacle_procrastination_desc: { tr: 'İşe başlamakta zorlanıyorum.', en: 'I have trouble getting started.', de: 'Ich habe Schwierigkeiten, anzufangen.', es: 'Tengo problemas para empezar.' },
  onboarding_obstacle_too_much: { tr: 'Çok Fazla İş', en: 'Too Much Work', de: 'Zu viel Arbeit', es: 'Demasiado Trabajo' },
  onboarding_obstacle_too_much_desc: { tr: 'Nereden başlayacağımı bilmiyorum.', en: "I don't know where to start.", de: 'Ich weiß nicht, wo ich anfangen soll.', es: 'No sé por dónde empezar.' },
  onboarding_obstacle_direction: { tr: 'Yönsüzlük', en: 'Lack of Direction', de: 'Orientierungslosigkeit', es: 'Falta de Dirección' },
  onboarding_obstacle_direction_desc: { tr: 'Neye odaklanmam gerektiğini bilmiyorum.', en: "I don't know what I should focus on.", de: 'Ich weiß nicht, worauf ich mich konzentrieren soll.', es: 'No sé en qué debería concentrarme.' },
  onboarding_obstacle_adhd: { tr: 'DEHB (Dikkat Eksikliği)', en: 'ADHD (Attention Deficit)', de: 'ADHS', es: 'TDAH' },
  onboarding_obstacle_adhd_desc: { tr: 'Odaklanmakta ve sürdürmekte zorlanıyorum.', en: 'I have trouble focusing and staying on track.', de: 'Ich habe Schwierigkeiten, mich zu konzentrieren.', es: 'Tengo problemas para concentrarme.' },
  onboarding_obstacle_sleep: { tr: 'Uyku Problemi / Yorgunluk', en: 'Sleep Problem / Fatigue', de: 'Schlafprobleme / Müdigkeit', es: 'Problemas de Sueño / Fatiga' },
  onboarding_obstacle_sleep_desc: { tr: 'Sürekli yorgun hissediyorum ve uykumu alamıyorum.', en: "I constantly feel tired and don't get enough sleep.", de: 'Ich fühle mich ständig müde.', es: 'Constantemente me siento cansado.' },
  onboarding_preparing: { tr: 'Hazırlanıyor...', en: 'Preparing...', de: 'Vorbereitung...', es: 'Preparando...' },
  onboarding_start: { tr: 'Başlayalım!', en: "Let's Start!", de: 'Fangen wir an!', es: '¡Empecemos!' },
  onboarding_error: { tr: 'Bir hata oluştu, lütfen tekrar deneyin.', en: 'An error occurred, please try again.', de: 'Ein Fehler ist aufgetreten, bitte versuchen Sie es erneut.', es: 'Ocurrió un error, por favor inténtelo de nuevo.' },

  // Personalities
  pers_hard_coach: { tr: 'Sert Koç', en: 'Hard Coach', de: 'Harter Coach', es: 'Entrenador Duro' },
  pers_friend: { tr: 'Arkadaş Gibi', en: 'Like a Friend', de: 'Wie ein Freund', es: 'Como un Amigo' },
  pers_aggressive: { tr: 'Agresif Motivatör', en: 'Aggressive Motivator', de: 'Aggressiver Motivator', es: 'Motivador Agresivo' },
  pers_adhd: { tr: 'DEHB Dostu', en: 'ADHD Friendly', de: 'ADHS-freundlich', es: 'Amigable con TDAH' },

  // Errors
  error_db_connection: { tr: 'Veritabanı bağlantısı kurulamadı. Lütfen internetinizi ve API anahtarlarınızı kontrol edin.', en: 'Database connection failed. Please check your internet and API keys.', de: 'Datenbankverbindung fehlgeschlagen. Bitte überprüfen Sie Ihr Internet und Ihre API-Schlüssel.', es: 'Error de conexión a la base de datos. Por favor, compruebe su internet y las claves API.' },
  error_ai_busy: { tr: 'AI şu an meşgul veya anahtar eksik. Lütfen tekrar deneyin.', en: 'AI is busy or key is missing. Please try again.', de: 'KI ist beschäftigt oder der Schlüssel fehlt. Bitte versuchen Sie es erneut.', es: 'La IA está ocupada o falta la clave. Por favor, inténtelo de nuevo.' },
  error_ai_focus: { tr: 'AI odak belirleyemedi. Lütfen internetinizi ve API anahtarlarınızı kontrol edin.', en: 'AI could not determine focus. Please check your internet and API keys.', de: 'KI konnte den Fokus nicht bestimmen. Bitte überprüfen Sie Ihr Internet und Ihre API-Schlüssel.', es: 'La IA no pudo determinar el enfoque. Por favor, compruebe su internet y las claves API.' },
  error_start_focus: { tr: 'Odak başlatılamadı. Lütfen internet bağlantınızı kontrol edin.', en: 'Focus could not be started. Please check your internet connection.', de: 'Fokus konnte nicht gestartet werden. Bitte überprüfen Sie Ihre Internetverbindung.', es: 'No se pudo iniciar el enfoque. Por favor, compruebe su conexión a Internet.' },

  // Common
  common_loading: { tr: 'Yükleniyor...', en: 'Loading...', de: 'Laden...', es: 'Cargando...' },
  common_error: { tr: 'Bir hata oluştu.', en: 'An error occurred.', de: 'Ein Fehler ist aufgetreten.', es: 'Ocurrió un error.' },
  common_save: { tr: 'Kaydet', en: 'Save', de: 'Speichern', es: 'Guardar' },
  common_cancel: { tr: 'Vazgeç', en: 'Cancel', de: 'Abbrechen', es: 'Cancelar' },
  common_delete: { tr: 'Sil', en: 'Delete', de: 'Löschen', es: 'Eliminar' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('app_language');
    return (saved as Language) || 'tr';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('app_language', lang);
  };

  const t = (key: string) => {
    if (!translations[key]) return key;
    return translations[key][language] || translations[key]['en'] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
