import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { useLogin, useRegister } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Gamepad2, User } from 'lucide-react';
import { signInWithGoogle, firebaseSignOut } from '@/lib/firebase';

const authSchema = z.object({
  nickname: z.string().min(2, '닉네임은 최소 2자 이상').max(20),
  password: z.string().min(4, '비밀번호는 최소 4자 이상'),
});

type AuthFormValues = z.infer<typeof authSchema>;

interface AuthModalProps {
  onLogin: (token: string) => void;
}

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

async function apiPost(path: string, body: object): Promise<{ token: string }> {
  const r = await fetch(`${BASE}/api${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || '요청 실패');
  return data;
}

// Google G logo SVG
function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" fill="none">
      <path d="M47.5 24.5c0-1.6-.1-3.2-.4-4.7H24v8.9h13.2c-.6 3-2.3 5.6-4.9 7.3v6h7.9c4.6-4.3 7.3-10.6 7.3-17.5z" fill="#4285F4"/>
      <path d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.9-6c-2.1 1.4-4.8 2.3-8 2.3-6.1 0-11.3-4.1-13.2-9.7H2.7v6.2C6.7 42.6 14.8 48 24 48z" fill="#34A853"/>
      <path d="M10.8 28.8A14.7 14.7 0 0 1 10 24c0-1.7.3-3.3.8-4.8v-6.2H2.7A23.9 23.9 0 0 0 0 24c0 3.9.9 7.6 2.7 10.8l8.1-6z" fill="#FBBC05"/>
      <path d="M24 9.5c3.4 0 6.5 1.2 8.9 3.5l6.6-6.6C35.9 2.1 30.5 0 24 0 14.8 0 6.7 5.4 2.7 13.2l8.1 6.2C12.7 13.6 17.9 9.5 24 9.5z" fill="#EA4335"/>
    </svg>
  );
}

export function AuthModal({ onLogin }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: { nickname: '', password: '' },
  });

  const loginMutation = useLogin();
  const registerMutation = useRegister();

  const onSubmit = (data: AuthFormValues) => {
    if (isLogin) {
      loginMutation.mutate({ data }, {
        onSuccess: (res) => onLogin(res.token),
        onError: (err: any) => toast({ title: '로그인 실패', description: err.data?.error || err.message, variant: 'destructive' }),
      });
    } else {
      registerMutation.mutate({ data }, {
        onSuccess: (res) => onLogin(res.token),
        onError: (err: any) => toast({ title: '회원가입 실패', description: err.data?.error || err.message, variant: 'destructive' }),
      });
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    try {
      const idToken = await signInWithGoogle();
      const data = await apiPost('/auth/google', { idToken });
      await firebaseSignOut(); // We use our own JWT from here on
      onLogin(data.token);
    } catch (e: any) {
      if (e?.code !== 'auth/popup-closed-by-user') {
        toast({ title: '구글 로그인 실패', description: e.message, variant: 'destructive' });
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGuest = async () => {
    setGuestLoading(true);
    try {
      const data = await apiPost('/auth/guest', {});
      onLogin(data.token);
    } catch (e: any) {
      toast({ title: '게스트 로그인 실패', description: e.message, variant: 'destructive' });
    } finally {
      setGuestLoading(false);
    }
  };

  const isPending = loginMutation.isPending || registerMutation.isPending;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="w-full max-w-md"
      >
        <div className="cyber-panel bg-card border border-border/50 rounded-xl p-8 shadow-2xl relative z-10 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-secondary to-accent" />

          {/* Header */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-primary/10 border border-primary/30 rounded-xl flex items-center justify-center mb-4 glow-primary">
              <Gamepad2 className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold font-mono tracking-tight glow-text-primary">3D ESCAPE</h1>
            <p className="text-muted-foreground text-sm mt-1 font-mono">
              SYSTEM ACCESS // {isLogin ? 'LOGIN' : 'REGISTER'}
            </p>
          </div>

          {/* Google button */}
          <button
            type="button"
            onClick={handleGoogle}
            disabled={googleLoading || guestLoading || isPending}
            data-testid="button-google-login"
            className="w-full flex items-center justify-center gap-3 h-12 rounded-lg border border-border/60 bg-white/5 hover:bg-white/10 transition-colors font-medium text-sm mb-3 disabled:opacity-50"
          >
            {googleLoading ? (
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            ) : (
              <GoogleIcon />
            )}
            <span>{googleLoading ? '연결 중...' : '구글로 로그인'}</span>
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-border/40" />
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">또는</span>
            <div className="flex-1 h-px bg-border/40" />
          </div>

          {/* Nickname/Password form */}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="nickname"
                render={({ field }) => (
                  <FormItem>
                    <Label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">닉네임</Label>
                    <FormControl>
                      <Input
                        placeholder="Player One"
                        {...field}
                        data-testid="input-nickname"
                        className="bg-background/50 border-primary/20 focus-visible:ring-primary focus-visible:border-primary font-mono text-lg py-6"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <Label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">비밀번호</Label>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="••••••••"
                        {...field}
                        data-testid="input-password"
                        className="bg-background/50 border-primary/20 focus-visible:ring-primary focus-visible:border-primary font-mono text-lg py-6"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={isPending || googleLoading || guestLoading}
                  data-testid="button-submit-auth"
                  className="w-full h-12 text-base font-bold tracking-widest bg-primary hover:bg-primary/90 text-primary-foreground relative overflow-hidden group"
                >
                  <span className="relative z-10">
                    {isPending ? '처리 중...' : isLogin ? '로그인' : '계정 만들기'}
                  </span>
                  <div className="absolute inset-0 bg-white/20 translate-y-[100%] group-hover:translate-y-[0%] transition-transform duration-300" />
                </Button>
              </div>
            </form>
          </Form>

          {/* Toggle login/register */}
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              data-testid="button-toggle-auth"
              className="text-xs font-mono text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest"
            >
              {isLogin ? '계정이 없으신가요? 회원가입' : '이미 계정이 있나요? 로그인'}
            </button>
          </div>

          {/* Guest divider + button */}
          <div className="flex items-center gap-3 mt-5 mb-3">
            <div className="flex-1 h-px bg-border/30" />
            <span className="text-xs font-mono text-muted-foreground/60 uppercase tracking-widest">빠른 시작</span>
            <div className="flex-1 h-px bg-border/30" />
          </div>

          <button
            type="button"
            onClick={handleGuest}
            disabled={guestLoading || googleLoading || isPending}
            data-testid="button-guest-login"
            className="w-full flex items-center justify-center gap-2 h-10 rounded-lg border border-border/30 bg-transparent hover:bg-white/5 transition-colors text-xs font-mono text-muted-foreground hover:text-foreground disabled:opacity-50"
          >
            {guestLoading ? (
              <div className="w-3 h-3 border-2 border-muted-foreground border-t-transparent rounded-full animate-spin" />
            ) : (
              <User className="w-3 h-3" />
            )}
            <span>{guestLoading ? '입장 중...' : '게스트로 플레이 (저장 없음)'}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
