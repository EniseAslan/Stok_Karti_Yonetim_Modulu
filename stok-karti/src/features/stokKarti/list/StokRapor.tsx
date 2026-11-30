import { useMemo } from 'react';
import {
  Durum,
  KATEGORI_OPTIONS,
  type StokKarti,
} from '../../../types/stokKarti.types';
import {
  formatCurrency,
  hesaplaStokDegeri,
} from '../../../utils/_project/stokKarti';
import styles from './StokRapor.module.scss';

interface StokRaporProps {
  items: StokKarti[];
}

interface GroupRow {
  label: string;
  adet: number;
  deger: number;
}

const NO_DEPO = 'Depo seçilmedi';

const toplamDeger = (list: StokKarti[]) =>
  list.reduce(
    (sum, i) => sum + hesaplaStokDegeri(i.stokMiktari, i.birimFiyat),
    0,
  );

interface GroupTableProps {
  title: string;
  rows: GroupRow[];
  total: number;
}

function GroupTable({ title, rows, total }: GroupTableProps) {
  return (
    <section className={styles.panel}>
      <h2 className={styles.panelTitle}>{title}</h2>
      {rows.map((row) => {
        const percent = total > 0 ? Math.round((row.deger / total) * 100) : 0;
        return (
          <div key={row.label} className={styles.row}>
            <div className={styles.rowHead}>
              <span className={styles.rowLabel}>{row.label}</span>
              <span>{formatCurrency(row.deger)}</span>
            </div>
            <div className={styles.rowMeta}>
              {row.adet} kart · %{percent}
            </div>
            <div className={styles.bar}>
              <div
                className={styles.barFill}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        );
      })}
    </section>
  );
}

function StokRapor({ items }: StokRaporProps) {
  const rapor = useMemo(() => {
    const total = toplamDeger(items);

    const kategoriRows: GroupRow[] = KATEGORI_OPTIONS.map((o) => {
      const group = items.filter((i) => i.kategori === o.value);
      return { label: o.label, adet: group.length, deger: toplamDeger(group) };
    });

    const byDepo = items.reduce<Record<string, StokKarti[]>>((acc, item) => {
      const key = item.depoAdi || NO_DEPO;
      acc[key] = [...(acc[key] ?? []), item];
      return acc;
    }, {});

    const depoRows: GroupRow[] = Object.entries(byDepo)
      .map(([label, group]) => ({
        label,
        adet: group.length,
        deger: toplamDeger(group),
      }))
      .sort((a, b) => b.deger - a.deger);

    const topItems = [...items]
      .sort(
        (a, b) =>
          hesaplaStokDegeri(b.stokMiktari, b.birimFiyat) -
          hesaplaStokDegeri(a.stokMiktari, a.birimFiyat),
      )
      .slice(0, 3);

    const outOfStock = items.filter((i) => i.stokMiktari === 0);
    const activeCount = items.filter((i) => i.durum === Durum.Aktif).length;

    return { total, kategoriRows, depoRows, topItems, outOfStock, activeCount };
  }, [items]);

  return (
    <div className={styles.report}>
      <section className={styles.cards}>
        <div className={`${styles.card} ${styles.cardPrimary}`}>
          <span className={styles.cardLabel}>Toplam stok değeri</span>
          <span className={styles.cardValue}>
            {formatCurrency(rapor.total)}
          </span>
        </div>
        <div className={styles.card}>
          <span className={styles.cardLabel}>Toplam kart</span>
          <span className={styles.cardValue}>{items.length}</span>
        </div>
        <div className={styles.card}>
          <span className={styles.cardLabel}>Aktif kart</span>
          <span className={styles.cardValue}>{rapor.activeCount}</span>
        </div>
        <div className={styles.card}>
          <span className={styles.cardLabel}>Stoğu biten</span>
          <span className={styles.cardValue}>{rapor.outOfStock.length}</span>
        </div>
      </section>

      <div className={styles.columns}>
        <GroupTable
          title="Kategoriye göre"
          rows={rapor.kategoriRows}
          total={rapor.total}
        />
        <GroupTable
          title="Depoya göre"
          rows={rapor.depoRows}
          total={rapor.total}
        />
      </div>

      <div className={styles.columns}>
        <section className={styles.panel}>
          <h2 className={styles.panelTitle}>En değerli 3 kart</h2>
          <ol className={styles.simpleList}>
            {rapor.topItems.map((item) => (
              <li key={item.id}>
                <strong>{item.ad}</strong> ({item.kod}) ·{' '}
                {formatCurrency(
                  hesaplaStokDegeri(item.stokMiktari, item.birimFiyat),
                )}
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.panel}>
          <h2 className={styles.panelTitle}>Stoğu biten kartlar</h2>
          {rapor.outOfStock.length === 0 ? (
            <p className={styles.muted}>Stoğu biten kart yok.</p>
          ) : (
            <ul className={styles.simpleList}>
              {rapor.outOfStock.map((item) => (
                <li key={item.id}>
                  <strong>{item.ad}</strong> ({item.kod})
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default StokRapor;