import type { NextPage } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import styles from '../styles/Home.module.css'

const Home: NextPage = () => {
  return (
    <div className={styles.container}>
      <Head>
        <title>Trade Map</title>
        <meta name="description" content="Gerenciamento de investimentos" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className={styles.main}>
        <h1 className={styles.title}>Trade Map</h1>

        <p className={styles.description}>
          Gerencie seus investimentos de renda fixa
        </p>

        <div className={styles.grid}>
          <Link href="/renda-fixa">
            <a className={styles.card}>
              <h2>Renda Fixa &rarr;</h2>
              <p>CDB, LCI, LCA, Tesouro Direto, Debêntures e muito mais.</p>
            </a>
          </Link>
        </div>
      </main>

      <footer className={styles.footer}>
        <span>Trade Map — Gestão de Investimentos</span>
      </footer>
    </div>
  )
}

export default Home
