import { supabase } from './supaBaseClient';

export async function createOrder(orderPayload) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) return { data: null, error: userError };
  if (!user) {
    return {
      data: null,
      error: new Error('You must be signed in to place a donation.'),
    };
  }

  return supabase
    .from('orders')
    .insert({
      user_id: user.id,
      order_code: orderPayload.orderId,
      full_name: orderPayload.fullName,
      phone: orderPayload.phone,
      plant_in_name: orderPayload.plantInName,
      occasion: orderPayload.occasion,
      message: orderPayload.message,
      tehsil: orderPayload.tehsil || 'Lahore City',
      union_council: orderPayload.unionCouncil,
      trees: orderPayload.selectedTrees,
      total_price: orderPayload.totalPrice,
      status:
        orderPayload.status === 'Pending Payment'
          ? 'Pending Payment'
          : orderPayload.totalPrice === 0
            ? 'Confirmed'
            : 'Paid',
    })
    .select()
    .single();
}
