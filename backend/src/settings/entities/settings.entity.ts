import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('settings')
export class Settings {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  key: string;

  @Column({ default: '+923001234567' })
  whatsappNumber: string;

  @Column({ default: 'Bob & Blossom' })
  brandName: string;

  @Column({ default: 'Dress Your Little Stars in Magic ✨' })
  tagline: string;

  @Column('jsonb', { nullable: true })
  heroVideo: { url: string; publicId?: string } | null;

  @Column('jsonb', { nullable: true })
  featuredVideo: { url: string; publicId?: string } | null;

  @Column('jsonb', { default: '[]' })
  showcaseVideos: { url: string; publicId?: string; title?: string }[];

  @Column({ nullable: true })
  instagramUrl: string;

  @Column({ nullable: true })
  facebookUrl: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
