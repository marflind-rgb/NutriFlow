'use client';
import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { getClinicalGuidelineSummary } from '@/ai/flows/clinical-guideline-summaries';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Sparkles } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

const FormSchema = z.object({
  patientCondition: z.string().min(3, {
    message: 'La condición debe tener al menos 3 caracteres.',
  }),
});

export default function GuidelineSummaryClient() {
  const [summary, setSummary] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      patientCondition: '',
    },
  });

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    setSummary(null);
    startTransition(async () => {
      try {
        const result = await getClinicalGuidelineSummary(data);
        setSummary(result.guidelineSummary);
      } catch (error) {
        console.error(error);
        toast({
          variant: 'destructive',
          title: 'Error al generar resumen',
          description: 'No se pudo contactar al servicio de IA. Inténtelo de nuevo más tarde.',
        });
      }
    });
  }

  return (
    <div className="space-y-4">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-end gap-2">
          <FormField
            control={form.control}
            name="patientCondition"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Condición del Paciente</FormLabel>
                <FormControl>
                  <Input placeholder="Ej: Insuficiencia renal en diálisis, EPOC, etc." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            Generar Resumen
          </Button>
        </form>
      </Form>
      
      {isPending && (
         <Card>
            <CardContent className="p-6">
                <div className="flex items-center justify-center space-x-2">
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                    <p className="text-muted-foreground">Generando resumen, por favor espere...</p>
                </div>
            </CardContent>
         </Card>
      )}

      {summary && (
        <Card className="bg-secondary/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Sparkles className="text-accent"/> Resumen Generado por IA</CardTitle>
            <CardDescription>Resumen de las guías clínicas para: "{form.getValues('patientCondition')}"</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: summary.replace(/\n/g, '<br />') }} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
