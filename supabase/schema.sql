-- =========================================================
-- SAN CHARLES — AO VIVO | SCHEMA DO BANCO DE DADOS SUPABASE
-- =========================================================
-- Execute este script no SQL Editor do Supabase para criar
-- a estrutura de dados, índices, triggers e políticas RLS.

-- 1. Criação do tipo ENUM para o status da live
DO $$ BEGIN
    CREATE TYPE broadcast_status AS ENUM ('offline', 'preparing', 'live', 'ended');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. Criação do tipo ENUM para layouts de transmissão
DO $$ BEGIN
    CREATE TYPE broadcast_layout AS ENUM ('screen-focus', 'camera-focus', 'screen-only', 'camera-only', 'side-by-side');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. Criação da tabela principal de transmissões
CREATE TABLE IF NOT EXISTS public.broadcasts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_name TEXT NOT NULL UNIQUE DEFAULT 'san-charles-live',
    title TEXT NOT NULL DEFAULT 'Transmissão Ao Vivo — San Charles',
    description TEXT DEFAULT 'Acompanhe ao vivo o compartilhamento de tela e demonstrações interativas.',
    status broadcast_status NOT NULL DEFAULT 'offline',
    layout broadcast_layout NOT NULL DEFAULT 'screen-focus',
    viewer_count INTEGER NOT NULL DEFAULT 0,
    started_at TIMESTAMPTZ,
    ended_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. Função e trigger para atualização automática do campo updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS set_broadcasts_updated_at ON public.broadcasts;
CREATE TRIGGER set_broadcasts_updated_at
    BEFORE UPDATE ON public.broadcasts
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- 5. Linha inicial padrão da sala de transmissão
INSERT INTO public.broadcasts (room_name, title, description, status, layout, viewer_count)
VALUES (
    'san-charles-live',
    'San Charles — Transmissão Ao Vivo',
    'Transmissão ao vivo de tela e webcam em alta definição com WebRTC.',
    'offline',
    'screen-focus',
    0
)
ON CONFLICT (room_name) DO NOTHING;

-- 6. Habilitação de Segurança em Nível de Linha (RLS)
ALTER TABLE public.broadcasts ENABLE ROW LEVEL SECURITY;

-- Política 1: Leitura pública para qualquer visitante (espectador anônimo)
DROP POLICY IF EXISTS "Public can view broadcast status" ON public.broadcasts;
CREATE POLICY "Public can view broadcast status"
    ON public.broadcasts
    FOR SELECT
    TO public
    USING (true);

-- Política 2: Modificação restrita a usuários autenticados (Admin)
DROP POLICY IF EXISTS "Authenticated users can update broadcast status" ON public.broadcasts;
CREATE POLICY "Authenticated users can update broadcast status"
    ON public.broadcasts
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Política 3: Inserção para usuários autenticados
DROP POLICY IF EXISTS "Authenticated users can insert broadcast" ON public.broadcasts;
CREATE POLICY "Authenticated users can insert broadcast"
    ON public.broadcasts
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

-- 7. Habilitar Realtime para a tabela broadcasts
-- (Permite que a página pública receba atualizações instantâneas sem refresh)
ALTER PUBLICATION supabase_realtime ADD TABLE public.broadcasts;
