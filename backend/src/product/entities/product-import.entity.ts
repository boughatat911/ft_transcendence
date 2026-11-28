import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

export type ProductImportResult = {
  importedCount: number;
  productIds: number[];
};

@Entity('product_imports')
export class ProductImport {
  @PrimaryColumn({ type: 'integer' })
  organization_id: number;

  @PrimaryColumn({ type: 'integer' })
  user_id: number;

  @PrimaryColumn({ type: 'uuid' })
  request_id: string;

  @Column({ type: 'varchar', length: 64 })
  fingerprint: string;

  @Column({ type: 'jsonb' })
  result: ProductImportResult;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;
}
