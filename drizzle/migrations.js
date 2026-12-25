import journal from './meta/_journal.json';
import m0000 from './0000_lumpy_korath.sql';
import m0001 from './0001_posicao_do_cartao.sql';
import m0002 from './0002_caminho_relativo_da_midia.sql';
import m0003 from './0003_ajustes_sensoriais.sql';

  export default {
    journal,
    migrations: {
      m0000,
m0001,
m0002,
m0003
    }
  }
  