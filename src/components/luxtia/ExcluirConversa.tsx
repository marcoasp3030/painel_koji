/** CONV-EXC: item do menu de ações para excluir a conversa (gestor+). */
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { MoreHorizontal, Trash2 } from "lucide-react";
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
import type { PapelAcesso } from "@/lib/acesso/papeis";
import { excluirConversa } from "@/lib/gateway-conversas.functions";
import { AVISO_EXCLUIR_CONVERSA, podeExcluirConversa } from "@/lib/conversa-excluir";

export function MenuExcluirConversa({
  papel,
  empresa,
  conversaId,
  onExcluida,
  disabled,
}: {
  papel: PapelAcesso | null | undefined;
  empresa: string | null | undefined;
  conversaId: string;
  onExcluida: () => void;
  disabled?: boolean;
}) {
  const [confirma, setConfirma] = useState(false);
  const excluir = useServerFn(excluirConversa);

  const mut = useMutation({
    mutationFn: () => excluir({ data: { empresa, conversa: conversaId } }),
    onSuccess: () => {
      toast.success("Conversa excluída.");
      setConfirma(false);
      onExcluida();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!podeExcluirConversa(papel)) return null;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            disabled={disabled || mut.isPending}
            aria-label="Ações da conversa"
            title="Ações da conversa"
          >
            <MoreHorizontal aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onSelect={() => setConfirma(true)}
          >
            <Trash2 className="size-4" aria-hidden />
            Excluir conversa
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog
        open={confirma}
        onOpenChange={(a) => {
          if (mut.isPending) return;
          setConfirma(a);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir esta conversa?</AlertDialogTitle>
            <AlertDialogDescription>{AVISO_EXCLUIR_CONVERSA}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={mut.isPending}>Cancelar</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={mut.isPending}
              onClick={() => mut.mutate()}
            >
              {mut.isPending ? "Excluindo…" : "Excluir conversa"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
