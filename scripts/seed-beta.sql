BEGIN;

DO $$
DECLARE
  v_admin uuid := '74702dfd-1868-478d-bb43-e19d24f09252';
  v_season uuid;
  v_venue_norte uuid;
  v_venue_sur uuid;
  v_venue_oeste uuid;
  v_cap uuid;
  v_team uuid;
  v_player uuid;
  v_match uuid;
  v_home uuid;
  v_away uuid;
  v_home_cap uuid;
  v_away_cap uuid;
  v_home_player uuid;
  v_away_player uuid;
  v_teams uuid[];
  v_round int;
  v_pair int;
  v_marker text;
BEGIN
  SELECT s.id INTO v_season FROM seasons s WHERE s.status = 'active' LIMIT 1;

  IF v_season IS NULL THEN
    RAISE EXCEPTION 'No hay temporada activa';
  END IF;

  INSERT INTO venues (name, address, zone, formats, reference_price, status, created_by)
  SELECT 'Complejo Sur', 'Av. del Sur 1200', 'Bahía Blanca sur', '["F5","F7"]'::jsonb, 42000, 'active', v_admin
  WHERE NOT EXISTS (SELECT 1 FROM venues v WHERE v.name = 'Complejo Sur');

  INSERT INTO venues (name, address, zone, formats, reference_price, status, created_by)
  SELECT 'Complejo Oeste', 'Ruta 3 km 8', 'Bahía Blanca oeste', '["F5","F7"]'::jsonb, 39000, 'active', v_admin
  WHERE NOT EXISTS (SELECT 1 FROM venues v WHERE v.name = 'Complejo Oeste');

  SELECT v.id INTO v_venue_norte FROM venues v WHERE v.name = 'Complejo Norte' LIMIT 1;
  SELECT v.id INTO v_venue_sur FROM venues v WHERE v.name = 'Complejo Sur' LIMIT 1;
  SELECT v.id INTO v_venue_oeste FROM venues v WHERE v.name = 'Complejo Oeste' LIMIT 1;

  FOR v_round IN 1..7 LOOP
    INSERT INTO users (provider, provider_account_id, email, name, username, hashtag, terms_accepted_at)
    VALUES (
      'dev',
      'beta' || v_round || '.cap@futbolbahia.test',
      'beta' || v_round || '.cap@futbolbahia.test',
      'Beta ' || v_round || ' Capitán',
      'beta0' || v_round,
      'FUTB',
      now()
    )
    ON CONFLICT (email) DO NOTHING;

    SELECT u.id INTO v_cap FROM users u WHERE u.email = 'beta' || v_round || '.cap@futbolbahia.test';

    INSERT INTO teams (name, slug, format, zone, status, created_by)
    VALUES (
      'Beta FC ' || v_round,
      'beta-fc-' || v_round,
      'F5',
      'Bahía Blanca',
      'active',
      v_admin
    )
    ON CONFLICT (slug) DO NOTHING;

    SELECT t.id INTO v_team FROM teams t WHERE t.slug = 'beta-fc-' || v_round;

    INSERT INTO team_formats (team_id, format, status)
    SELECT v_team, 'F5', 'active'
    WHERE NOT EXISTS (
      SELECT 1 FROM team_formats tf WHERE tf.team_id = v_team AND tf.format = 'F5'
    );

    IF NOT EXISTS (
      SELECT 1 FROM team_memberships tm WHERE tm.team_id = v_team AND tm.user_id = v_cap
    ) THEN
      INSERT INTO team_memberships (team_id, user_id, role, status)
      VALUES (v_team, v_cap, 'captain', 'active');
    END IF;

    FOR v_pair IN 2..5 LOOP
      INSERT INTO users (provider, provider_account_id, email, name, username, hashtag, terms_accepted_at)
      VALUES (
        'dev',
        'beta' || v_round || '.j' || v_pair || '@futbolbahia.test',
        'beta' || v_round || '.j' || v_pair || '@futbolbahia.test',
        'Beta ' || v_round || ' Jugador ' || v_pair,
        'beta0' || v_round || '_j' || v_pair,
        'FUTB',
        now()
      )
      ON CONFLICT (email) DO NOTHING;

      SELECT u.id INTO v_player FROM users u WHERE u.email = 'beta' || v_round || '.j' || v_pair || '@futbolbahia.test';

      IF NOT EXISTS (
        SELECT 1 FROM team_memberships tm WHERE tm.team_id = v_team AND tm.user_id = v_player
      ) THEN
        INSERT INTO team_memberships (team_id, user_id, role, status)
        VALUES (v_team, v_player, 'player', 'active');
      END IF;
    END LOOP;
  END LOOP;

  SELECT array_agg(t.id ORDER BY t.slug) INTO v_teams
  FROM teams t
  WHERE t.slug LIKE 'beta-fc-%'
     OR t.slug IN ('bahia-fc', 'atletico-prueba', 'deportivo-tercero');

  FOR v_round IN 1..3 LOOP
    FOR v_pair IN 1..5 LOOP
      v_marker := 'beta-seed-r' || v_round || '-' || v_pair;

      IF EXISTS (SELECT 1 FROM matches m WHERE m.notes = v_marker) THEN
        CONTINUE;
      END IF;

      v_home := v_teams[1 + ((v_pair - 1 + v_round - 1) % 10)];
      v_away := v_teams[1 + ((v_pair + 4 + v_round - 1) % 10)];

      IF v_home = v_away THEN
        CONTINUE;
      END IF;

      SELECT tm.user_id INTO v_home_cap
      FROM team_memberships tm
      WHERE tm.team_id = v_home AND tm.role = 'captain' AND tm.status = 'active'
      LIMIT 1;

      SELECT tm.user_id INTO v_away_cap
      FROM team_memberships tm
      WHERE tm.team_id = v_away AND tm.role = 'captain' AND tm.status = 'active'
      LIMIT 1;

      IF v_home_cap IS NULL OR v_away_cap IS NULL THEN
        CONTINUE;
      END IF;

      INSERT INTO matches (
        season_id, creator_team_id, creator_user_id, opponent_team_id, venue_id,
        venue_name_snapshot, format, scheduled_at, price_per_team, level, gender,
        status, is_official, booking_declared, notes
      )
      VALUES (
        v_season, v_home, v_home_cap, v_away,
        CASE (v_pair % 3)
          WHEN 0 THEN v_venue_norte
          WHEN 1 THEN v_venue_sur
          ELSE v_venue_oeste
        END,
        CASE (v_pair % 3)
          WHEN 0 THEN 'Complejo Norte'
          WHEN 1 THEN 'Complejo Sur'
          ELSE 'Complejo Oeste'
        END,
        'F5',
        now() - ((v_round * 7 + v_pair) || ' days')::interval,
        40000, 'intermedio', 'mixto', 'validated', true, true, v_marker
      )
      RETURNING id INTO v_match;

      INSERT INTO match_results (
        match_id, submitted_by, submitted_by_team_id, home_score, away_score,
        status, submitted_at, confirmed_at
      )
      VALUES (
        v_match, v_home_cap, v_home, 2, 1, 'confirmed',
        now() - ((v_round * 7 + v_pair) || ' days')::interval,
        now() - ((v_round * 7 + v_pair) || ' days')::interval
      );

      INSERT INTO result_versions (match_id, version, home_score, away_score, status, changed_by)
      VALUES (v_match, 1, 2, 1, 'confirmed', v_home_cap);

      INSERT INTO point_entries (
        season_id, match_id, team_id, format, type, points, goals_for, goals_against, status
      )
      VALUES
        (v_season, v_match, v_home, 'F5', 'match', 3, 2, 1, 'active'),
        (v_season, v_match, v_away, 'F5', 'match', 0, 1, 2, 'active');

      INSERT INTO match_players (match_id, team_id, user_id)
      SELECT v_match, tm.team_id, tm.user_id
      FROM team_memberships tm
      WHERE tm.team_id IN (v_home, v_away) AND tm.status = 'active'
      ON CONFLICT (match_id, user_id) DO NOTHING;

      SELECT tm.user_id INTO v_home_player
      FROM team_memberships tm
      WHERE tm.team_id = v_home AND tm.status = 'active'
      ORDER BY tm.joined_at
      LIMIT 1;

      SELECT tm.user_id INTO v_away_player
      FROM team_memberships tm
      WHERE tm.team_id = v_away AND tm.status = 'active'
      ORDER BY tm.joined_at
      LIMIT 1;

      INSERT INTO match_events (match_id, team_id, player_id, type)
      VALUES
        (v_match, v_home, v_home_player, 'goal'),
        (v_match, v_home, v_home_player, 'goal'),
        (v_match, v_away, v_away_player, 'goal');
    END LOOP;
  END LOOP;
END $$;

COMMIT;
