import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import styles from './admin.module.css';

export const metadata: Metadata = { title:'Управление сайтом · Кыргыз Эко Пак', robots:{index:false,follow:false} };
export default function AdminLayout({children}:{children:ReactNode}) { return <main className={styles.root}>{children}</main>; }
