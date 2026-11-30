import type { FocusEvent } from 'react';
import type { FormikProps } from 'formik';
import type { StokKartiFormValues } from '../../../types/stokKarti.types';
import { formatCurrency } from '../../../utils/_project/stokKarti';
import Field from './Field';
import styles from './StokKartiCard.module.scss';

interface StokBilgileriProps {
  formik: FormikProps<StokKartiFormValues>;
  stokDegeri: number;
  onDepoSec: () => void;
}

type ValidatedField = 'stokMiktari' | 'birimFiyat';

const selectOnFocus = (e: FocusEvent<HTMLInputElement>) => e.target.select();

function StokBilgileri({ formik, stokDegeri, onDepoSec }: StokBilgileriProps) {
  const error = (name: ValidatedField) =>
    formik.touched[name] ? formik.errors[name] : undefined;

  const inputClass = (name: ValidatedField) =>
    `${styles.input} ${error(name) ? styles.invalid : ''}`;

  return (
    <>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Stok ve Fiyat</h2>

        <div className={styles.fields}>
          <Field
            label="Stok Miktarı"
            htmlFor="stokMiktari"
            required
            error={error('stokMiktari')}
          >
            <input
              id="stokMiktari"
              name="stokMiktari"
              type="number"
              placeholder="0"
              step="any"
              className={inputClass('stokMiktari')}
              value={formik.values.stokMiktari}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              onFocus={selectOnFocus}
            />
          </Field>

          <Field
            label="Birim Fiyat (₺)"
            htmlFor="birimFiyat"
            required
            error={error('birimFiyat')}
          >
            <input
              id="birimFiyat"
              name="birimFiyat"
              type="number"
              placeholder="0"
              step="any"
              className={inputClass('birimFiyat')}
              value={formik.values.birimFiyat}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              onFocus={selectOnFocus}
            />
          </Field>

          <div className={styles.valueBox}>
            <span className={styles.valueLabel}>Stok Değeri</span>
            <strong className={styles.valueAmount}>
              {formatCurrency(stokDegeri)}
            </strong>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Depo Bilgileri</h2>
        <div className={styles.depoRow}>
          <span className={styles.depoValue}>
            {formik.values.depoAdi || 'Depo seçilmedi'}
          </span>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={onDepoSec}
          >
            Depo Seç
          </button>
        </div>
      </section>
    </>
  );
}

export default StokBilgileri;