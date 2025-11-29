'use client';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Receipt } from 'lucide-react';
import { Expense, UserProfile } from '@/lib/types';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/providers/auth-provider';

interface ExpenseSplitterProps {
  initialExpenses: Expense[];
  members: UserProfile[];
  tripId: string;
}

export default function ExpenseSplitter({ initialExpenses, members, tripId }: ExpenseSplitterProps) {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();

  const handleAddExpense = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!currentUser || !tripId) {
        toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to add an expense.' });
        return;
    }
    
    const form = event.currentTarget;
    const description = (form.elements.namedItem('description') as HTMLInputElement).value;
    const amount = parseFloat((form.elements.namedItem('amount') as HTMLInputElement).value);

    if (description && amount > 0) {
        try {
            const { error } = await supabase
                .from('expenses')
                .insert({
                    description: description,
                    amount: amount,
                    entered_by: currentUser.id,
                    payer_id: currentUser.id,
                    split_method: 'equal',
                    members_to_split: members.map(m => m.uid),
                    trip_id: tripId,
                    created_at: new Date().toISOString()
                });

            if (error) throw error;

            toast({ title: 'Expense Added', description: `${description} has been added to the list.`});
            form.reset();
        } catch (error: any) {
            console.error("Error adding expense:", error.message || error);
            toast({ variant: 'destructive', title: 'Failed to Add Expense', description: error.message });
        }
    }
  };

  const totalSpent = initialExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const perPersonShare = members.length > 0 ? totalSpent / members.length : 0;

  const balances = members.map((member) => {
    const spent = initialExpenses.filter((e) => e.payer_id === member.uid).reduce((sum, e) => sum + e.amount, 0);
    return {
      member,
      balance: spent - perPersonShare,
    };
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8 text-slate-100">
      <Card className="bg-transparent border-none shadow-none">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2 text-white tracking-wide font-bold">
            <Receipt className="w-6 h-6" /> Add an Expense
          </CardTitle>
          <CardDescription className="text-slate-400">Track shared costs for the trip.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddExpense} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="description" className="text-slate-300">Description</Label>
              <Input
                id="description"
                name="description"
                placeholder="e.g., Dinner, Museum tickets"
                required
                className="bg-slate-800/50 border-white/10 text-white placeholder:text-slate-400"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="amount" className="text-slate-300">Amount</Label>
              <Input
                id="amount"
                name="amount"
                type="number"
                placeholder="0.00"
                required
                min="0.01"
                step="0.01"
                className="bg-slate-800/50 border-white/10 text-white placeholder:text-slate-400"
              />
            </div>
            <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white">
              <PlusCircle className="mr-2 h-4 w-4" /> Add Expense
            </Button>
          </form>
        </CardContent>
      </Card>
      <Card className="bg-slate-800/60 border border-white/10 rounded-xl p-4 shadow-inner">
        <CardHeader>
          <CardTitle className="font-headline text-white tracking-wide font-bold">Expense Summary</CardTitle>
          <CardDescription className="text-slate-400">Total spent: {formatCurrency(totalSpent)}</CardDescription>
        </CardHeader>
        <CardContent>
          <h4 className="font-semibold mb-2 text-white tracking-wide">Net Balances</h4>
          <p className="text-sm text-slate-400 mb-4">
            Each person's share is {formatCurrency(perPersonShare)}.
          </p>
          <Table>
            <TableHeader>
              <TableRow className="border-b-white/10">
                <TableHead className="text-slate-300">Member</TableHead>
                <TableHead className="text-right text-slate-300">Balance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {balances.map(({ member, balance }) => (
                <TableRow key={member.uid} className="border-b-white/10">
                  <TableCell className="font-medium text-slate-200">
                    {member.Name} {member.uid === currentUser?.id && '(You)'}
                  </TableCell>
                  <TableCell
                    className={`text-right font-mono ${balance >= 0 ? 'text-green-400' : 'text-red-400'}`}
                  >
                    {balance >= 0 ? `+${formatCurrency(balance)}` : formatCurrency(balance)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <p className="text-xs text-slate-400 mt-4">
            A positive balance means you are owed money, a negative balance means you owe money.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
