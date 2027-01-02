// This file is required for Expo/React Native SQLite migrations - https://orm.drizzle.team/quick-sqlite/expo

import journal from './meta/_journal.json';
import m0000 from './0000_lumpy_korath.sql';
import m0001 from './0001_posicao_do_cartao.sql';
import m0002 from './0002_caminho_relativo_da_midia.sql';
import m0003 from './0003_ajustes_sensoriais.sql';
import m0004 from './0004_personagem.sql';
import m0005 from './0005_visual_discreto.sql';

  export default {
    journal,
    migrations: {
      m0000,
m0001,
m0002,
m0003,
m0004,
m0005
    }
  }
  