/** IMG-BV: cartão Imagem de boas-vindas na aba Comportamento do agente. */
import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ImageIcon, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Ajuda, type ContextoGateway } from "@/components/luxtia/Gateway";
import { Cartao } from "@/components/luxtia/Superficie";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { peloMenos } from "@/lib/acesso/papeis";
import {
  baixarArquivoImagemBoasVindas,
  enviarImagemBoasVindas,
  lerImagemBoasVindas,
  removerImagemBoasVindas,
} from "@/lib/gateway-imagem-boas-vindas.functions";
import {
  ACEITA_IMAGEM_BOAS_VINDAS,
  AJUDA_IMAGEM_BOAS_VINDAS,
  arquivoParaDataUrl,
  conteudoBase64DaImagem,
  dataUrlDaPrevia,
  problemaNaImagemBoasVindas,
} from "@/lib/imagem-boas-vindas";

export function ImagemBoasVindas({
  ctx,
  agenteId,
}: {
  ctx: ContextoGateway;
  agenteId: string;
}) {
  const queryClient = useQueryClient();
  const podeVer = peloMenos(ctx.papel, "supervisor");
  const podeEditar = peloMenos(ctx.papel, "gestor");
  const inputRef = useRef<HTMLInputElement>(null);
  const [previaLocal, setPreviaLocal] = useState<string | null>(null);

  const ler = useServerFn(lerImagemBoasVindas);
  const baixar = useServerFn(baixarArquivoImagemBoasVindas);
  const enviar = useServerFn(enviarImagemBoasVindas);
  const remover = useServerFn(removerImagemBoasVindas);

  const meta = useQuery({
    queryKey: ["gateway", "imagem-boas-vindas", ctx.empresa, agenteId],
    queryFn: () => ler({ data: { empresa: ctx.empresa, agente: agenteId } }),
    enabled: podeVer && Boolean(ctx.empresa),
  });

  const temImagem = Boolean(meta.data?.imagem);
  const arquivo = useQuery({
    queryKey: [
      "gateway",
      "imagem-boas-vindas-arquivo",
      ctx.empresa,
      agenteId,
      meta.data?.imagem?.atualizado_em ?? "",
    ],
    queryFn: () => baixar({ data: { empresa: ctx.empresa, agente: agenteId } }),
    enabled: podeVer && temImagem && Boolean(ctx.empresa),
  });

  const urlPrevia =
    previaLocal ??
    (arquivo.data ? dataUrlDaPrevia(arquivo.data.tipo, arquivo.data.base64) : null);

  const recarregar = async () => {
    setPreviaLocal(null);
    await queryClient.invalidateQueries({
      queryKey: ["gateway", "imagem-boas-vindas", ctx.empresa, agenteId],
    });
    await queryClient.invalidateQueries({
      queryKey: ["gateway", "imagem-boas-vindas-arquivo", ctx.empresa, agenteId],
    });
  };

  const salvar = useMutation({
    mutationFn: async (file: File) => {
      const problema = problemaNaImagemBoasVindas(file);
      if (problema) throw new Error(problema);
      const dataUrl = await arquivoParaDataUrl(file);
      setPreviaLocal(dataUrl);
      return enviar({
        data: {
          empresa: ctx.empresa,
          agente: agenteId,
          conteudo: conteudoBase64DaImagem(dataUrl),
        },
      });
    },
    onSuccess: async () => {
      toast.success("Imagem de boas-vindas salva.");
      await recarregar();
    },
    onError: (e: Error) => {
      setPreviaLocal(null);
      toast.error(e.message);
    },
  });

  const apagar = useMutation({
    mutationFn: () => remover({ data: { empresa: ctx.empresa, agente: agenteId } }),
    onSuccess: async () => {
      toast.success("Imagem de boas-vindas removida.");
      await recarregar();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!podeVer) return null;

  return (
    <Cartao className="p-4">
      <h2 className="text-sm font-medium text-ink-900">Imagem de boas-vindas</h2>
      <Ajuda>{AJUDA_IMAGEM_BOAS_VINDAS}</Ajuda>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex size-40 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-base-200 bg-base-50">
          {urlPrevia ? (
            <img
              src={urlPrevia}
              alt="Prévia da imagem de boas-vindas"
              className="max-h-full max-w-full object-contain"
            />
          ) : meta.isLoading || (temImagem && arquivo.isLoading) ? (
            <p className="px-3 text-center text-xs text-ink-500">Carregando…</p>
          ) : (
            <div className="flex flex-col items-center gap-1 px-3 text-ink-500">
              <ImageIcon className="size-8" aria-hidden />
              <p className="text-center text-xs">Sem imagem</p>
            </div>
          )}
        </div>

        {podeEditar ? (
          <div className="flex flex-wrap gap-2">
            <input
              ref={inputRef}
              type="file"
              accept={ACEITA_IMAGEM_BOAS_VINDAS}
              className="sr-only"
              aria-label="Enviar imagem de boas-vindas"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) salvar.mutate(file);
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={salvar.isPending || apagar.isPending}
              onClick={() => inputRef.current?.click()}
            >
              <Upload className="size-4" aria-hidden />
              {salvar.isPending ? "Enviando…" : "Enviar imagem"}
            </Button>
            {temImagem || urlPrevia ? (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    disabled={salvar.isPending || apagar.isPending}
                  >
                    <Trash2 className="size-4" aria-hidden /> Remover
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Remover a imagem de boas-vindas?</AlertDialogTitle>
                    <AlertDialogDescription>
                      A primeira resposta do atendimento no WhatsApp volta a ser só texto.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      onClick={() => apagar.mutate()}
                    >
                      Remover
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : null}
          </div>
        ) : null}
      </div>
    </Cartao>
  );
}
