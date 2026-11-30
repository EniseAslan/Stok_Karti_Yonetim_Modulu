import type { FormikProps } from 'formik';
import {
  BIRIM_OPTIONS,
  DURUM_OPTIONS,
  KATEGORI_OPTIONS,
   type StokKartiFormValues,
} from '../../../types/stokKarti.types';
import Field from './Field';
import styles from './StokKartiCard.module.scss';

interface GenelBilgilerProps {
  formik: FormikProps<StokKartiFormValues>;
}

function GenelBilgiler({ formik }: GenelBilgilerProps) {
  const adError = formik.touched.ad ? formik.errors.ad : undefined;

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Genel Bilgiler</h2>

      <div className={styles.fields}>
        <Field label="Stok Kodu" htmlFor="kod">
          <input
            id="kod"
            name="kod"
            type="text"
            className={styles.input}
            value={formik.values.kod}
            onChange={formik.handleChange}
          />
        </Field>

        <Field label="Stok Adı" htmlFor="ad" required error={adError}>
          <input
            id="ad"
            name="ad"
            type="text"
            className={`${styles.input} ${adError ? styles.invalid : ''}`}
            value={formik.values.ad}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />
        </Field>

        <Field label="Kategori" htmlFor="kategori">
          <select
            id="kategori"
            name="kategori"
            className={styles.input}
            value={formik.values.kategori}
            onChange={formik.handleChange}
          >
            {KATEGORI_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Birim" htmlFor="birim">
          <select
            id="birim"
            name="birim"
            className={styles.input}
            value={formik.values.birim}
            onChange={formik.handleChange}
          >
            {BIRIM_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Durum" htmlFor="durum">
          <select
            id="durum"
            name="durum"
            className={styles.input}
            value={formik.values.durum}
            onChange={formik.handleChange}
          >
            {DURUM_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
      </div>
    </section>
  );
}

export default GenelBilgiler;