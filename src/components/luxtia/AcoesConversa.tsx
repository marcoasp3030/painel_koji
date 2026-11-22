/**
 * Menu de ações da conversa: Bloquear cliente (BLOQ1, supervisor+) e Excluir conversa (CONV-EXC, gestor+).
 */
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Ban, MoreHorizontal, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { PapelAcesso } from "@/lib/acesso/papeis";
import {
  AVISO_BLOQUEAR_CLIENTE,
  LIMITE_MOTIVO_BLOQUEIO,
  podeBloquearCliente,
} from "@/lib/contato-bloquear";
import { AVISO_EXCLUIR_CONVERSA, podeExcluirConversa } from "@/lib/conversa-excluir";
import { bloquearContato } from "@/lib/gateway-contatos.functions";
import { excluirConversa } from "@/lib/gateway-conversas.functions";

export function MenuAcoesConversa({
  papel,
  empresa,
  conversaId,
  contatoId,
  onExcluida,
  onBloqueado,
  disabled,
}: {
  papel: PapelAcesso | null | undefined;
  empresa: string | null | undefined;
  conversaId: string;
  contatoId: string | null | undefined;
  onExcluida: () => void;
  onBloqueado?: () => void;
  disabled?: boolean;
}) {
  const [confirmaExcluir, setConfirmaExcluir] = useState(false);
  const [confirmaBloquear, setConfirmaBloquear] = useState(false);
  const [motivo, setMotivo] = useState("");
  const excluir = useServerFn(excluirConversa);
  const bloquear = useServerFn(bloquearContato);

  const podeExcluir = podeExcluirConversa(papel);
  const podeBloquear = podeBloquearCliente(papel) && Boolean(contatoId);
  if (!podeExcluir && !podeBloquear) return null;

  const mutExcluir = useMutation({
    mutationFn: () => excluir({ data: { empresa, conversa: conversaId } }),
    onSuccess: () => {
      toast.success("Conversa excluída.");
      setConfirmaExcluir(false);
      onExcluida();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const mutBloquear = useMutation({
    mutationFn: () =>
      bloquear({
        data: {
          empresa,
          contato: contatoId!,
          ...(motivo.trim() ? { motivo: motivo.trim() } : {}),
        },
      }),
    onSuccess: () => {
      toast.success("Cliente bloqueado.");
      setConfirmaBloquear(false);
      setMotivo("");
      onBloqueado?.();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const pendente = mutExcluir.isPending || mutBloquear.isPending;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            disabled={disabled || pendente}
            aria-label="Ações da conversa"
            title="Ações da conversa"
          >
            <MoreHorizontal aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          {podeBloquear ? (
            <DropdownMenuItem onSelect={() => setConfirmaBloquear(true)}>
              <Ban className="size-4" aria-hidden />
              Bloquear cliente
            </DropdownMenuItem>
          ) : null}
          {podeExcluir ? (
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onSelect={() => setConfirmaExcluir(true)}
            >
              <Trash2 className="size-4" aria-hidden />
              Excluir conversa
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog
        open={confirmaBloquear}
        onOpenChange={(a) => {
          if (mutBloquear.isPending) return;
          setConfirmaBloquear(a);
          if (!a) setMotivo("");
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bloquear este cliente?</AlertDialogTitle>
            <AlertDialogDescription>{AVISO_BLOQUEAR_CLIENTE}</AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="motivo-bloqueio">Motivo (opcional)</Label>
            <Textarea
              id="motivo-bloqueio"
              value={motivo}
              maxLength={LIMITE_MOTIVO_BLOQUEIO}
              rows={2}
              placeholder="Ex.: spam, assédio…"
              onChange={(e) => setMotivo(e.target.value)}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={mutBloquear.isPending}>Cancelar</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={mutBloquear.isPending}
              onClick={() => mutBloquear.mutate()}
            >
              {mutBloquear.isPending ? "Bloqueando…" : "Bloquear cliente"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={confirmaExcluir}
        onOpenChange={(a) => {
          if (mutExcluir.isPending) return;
          setConfirmaExcluir(a);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir esta conversa?</AlertDialogTitle>
            <AlertDialogDescription>{AVISO_EXCLUIR_CONVERSA}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={mutExcluir.isPending}>Cancelar</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={mutExcluir.isPending}
              onClick={() => mutExcluir.mutate()}
            >
              {mutExcluir.isPending ? "Excluindo…" : "Excluir conversa"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
