import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';
import type { WorkoutExercise } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const { workoutDate, title, exercises } = (await request.json()) as {
      workoutDate: string;
      title: string;
      exercises: WorkoutExercise[];
    };

    const supabase = await createServerSupabase();
    if (!supabase) {
      return NextResponse.json({ ok: true, mode: 'local-demo', syncedCount: exercises.length });
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
    }

    const totalVolume = exercises.reduce((sum, ex) => sum + ex.weight * ex.reps * ex.sets, 0);
    const allDone = exercises.length > 0 && exercises.every((ex) => ex.done);

    await supabase.from('workout_sessions').upsert(
      {
        user_id: user.id,
        workout_date: workoutDate,
        title,
        exercises,
        total_volume: totalVolume,
        completed: allDone,
      },
      { onConflict: 'user_id,workout_date' }
    );

    // 24시간 계획표의 linked_module='workout' 블록에 자동 반영
    const { data: block } = await supabase
      .from('schedule_blocks')
      .select('id')
      .eq('user_id', user.id)
      .eq('schedule_date', workoutDate)
      .eq('linked_module', 'workout')
      .maybeSingle();

    if (block) {
      await supabase.from('schedule_subtasks').delete().eq('block_id', block.id);
      if (exercises.length > 0) {
        await supabase.from('schedule_subtasks').insert(
          exercises.map((ex) => ({
            user_id: user.id,
            block_id: block.id,
            title: `${ex.name} (${ex.weight}kg × ${ex.reps}회)`,
            done: ex.done,
            external_ref_id: ex.id,
          }))
        );
      }
      await supabase.from('schedule_blocks').update({ done: allDone }).eq('id', block.id);
    }

    return NextResponse.json({ ok: true, synced: true, allDone, totalVolume });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
