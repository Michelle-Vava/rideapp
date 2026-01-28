import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TouchableOpacity, KeyboardAvoidingView, Platform, Pressable, StyleSheet } from "react-native";
import { MotiView } from "moti";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { DEMO_PLACES } from "../../../data/places";
import { DateTimeWheelModal } from "../../../components/ui/DateTimeWheelModal";
import { MapPickModal } from "../../../components/ui/MapPickModal";
import { useTrips, Trip } from "../../../store/tripsStore"; // Trip still used for typing when posting driver ride
import { useStore } from "../../../store";
import { useToastStore } from "../../../lib/smartToast";
import { useCreateRide, type Place } from "../../../store/createRide";
import { MiniRouteMap } from "../../../components/ui/MiniRouteMap";
import { kmBetween, suggestPrice } from "../../../lib/routePricing";
import { Chip } from "../../../components/ui/Chip";
import { Stepper } from "../../../components/ui/Stepper";
import { BottomSheet } from "../../../components/ui/BottomSheet";
import { shareRide } from "../../../lib/share";
import { fabBottomOffset } from "../../../lib/ui";
import { scheduleReminder } from "../../../lib/notifications";
import { AppHeader } from "../../../components/ui/AppHeader";
import { useTheme } from "../../../hooks/useTheme";

const SectionCard = ({title, children}:{title:string;children:React.ReactNode}) => {
	const { colors } = useTheme();
	return (
		<View style={{ marginTop:12, borderRadius:14, backgroundColor: colors.surface, padding:12, shadowColor:"#000", shadowOpacity:0.06, shadowRadius:10, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }}>
			<Text style={{ fontWeight:"700", marginBottom:8, color: colors.text }}>{title}</Text>
			{children}
		</View>
	);
};

export default function CreateRideWizard() {
  const { colors, theme } = useTheme();
	const { edit } = useLocalSearchParams<{ edit?: string }>();
	const insets = useSafeAreaInsets();
	const addTrip = useTrips(s => s.add);
	const removeTrip = useTrips(s => s.remove);
			const addRide = useStore(s => s.addRide);
			const updateRide = useStore(s => s.updateRide);
			const ridesList = useStore(s => s.rides);
	const removeRide = useStore(s => s.removeRide);
	const profile = useStore(s => s.profile);
  const rides = useStore(s => s.rides);
	const { showToast } = useToastStore();

	const [showTime, setShowTime] = useState(false);
	const [showMapFrom, setShowMapFrom] = useState<null | 'from' | 'to'>(null);
	const [step, setStep] = useState(1);
	const { draft, set, reset } = useCreateRide();
	const role = useStore(s => s.role);
  const setRole = useStore(s => s.setRole);
	const isDriver = role === 'driver';
	const [showSuccess, setShowSuccess] = useState<{ id: string } | null>(null);
	const [dir, setDir] = useState<"next"|"prev">("next");
	const [remindMe, setRemindMe] = useState(true);
	const [stepsSegW, setStepsSegW] = useState(0);

		// Smart Prefill (Step 0) and Edit prefill
	useEffect(() => {
				if (edit) {
					const r = ridesList.find(r => r.id === edit);
				if (r) {
					const from = DEMO_PLACES.find(p => p.name === r.origin) as any;
					const to = DEMO_PLACES.find(p => p.name === r.destination) as any;
					set({ from, to, when: new Date(r.dateISO), seats: r.seatsTotal, price: r.price, policy: r.policy as any });
				}
				return;
			}
			if (!draft.from || !draft.to || !draft.when) {
			const from = DEMO_PLACES[0] as unknown as Place;
			const to = DEMO_PLACES[1] as unknown as Place;
			const when = new Date(Date.now() + 45 * 60 * 1000);
			let price: number | undefined = draft.price;
			if (!price) {
				const km = kmBetween(from, to);
				price = suggestPrice(km);
			}
			set({ from, to, when, price });
		}
	}, []);

  // Helper: repeat most recent ride by this driver
  function repeatLastRide() {
    const myRides = rides.filter(r => r.driver.id === profile.id);
    if (myRides.length === 0) return;
    const last = myRides[myRides.length - 1];
    const from = DEMO_PLACES.find(p => p.name === last.origin);
    const to = DEMO_PLACES.find(p => p.name === last.destination);
    const when = new Date(Date.now() + 60 * 60 * 1000);
    const km = from && to ? kmBetween(from as any, to as any) : undefined;
    const price = km ? suggestPrice(km) : last.price;
    set({ from: from as any, to: to as any, when, price, seats: last.seatsTotal });
  }

	const canNext1 = !!draft.from && !!draft.to && draft.from.id !== draft.to.id;
	const canNext2 = !!draft.when && draft.when.getTime() > Date.now();
	// Step 3 differs: driver sets seats+price; passenger only confirms summary (no price required)
	const canNext3 = isDriver ? ((draft.seats ?? 0) >= 1 && (draft.price ?? 0) >= 1) : true;
	const totalSteps = isDriver ? 4 : 3;
  const stepLabels = isDriver ? ["Where","When","Rules","Review"] : ["Where","When","Review"]; 
  const activeIdx = Math.min(Math.max(0, step - 1), stepLabels.length - 1);

		function postRide() {
		if (!draft.from || !draft.to || !draft.when || !draft.price || !draft.seats) {
			showToast({ type: 'error', title: 'Missing info', message: 'Please complete all steps before posting.', duration: 3000 });
			return;
		}
			if (edit) {
				try {
					updateRide(edit as any, {
						origin: draft.from.name,
						destination: draft.to.name,
						dateISO: draft.when.toISOString(),
						seatsTotal: draft.seats,
						seatsLeft: draft.seats, // simple update; could preserve current seatsLeft in future
						price: draft.price,
						policy: draft.policy as any,
					} as any);
					showToast({ type: 'success', title: 'Ride updated', message: 'Your changes have been saved.' });
					router.replace(`/(tabs)/ride/${edit}`);
					return;
				} catch (e) {
					showToast({ type: 'error', title: 'Update failed', message: 'Please try again.' });
					return;
				}
			}
		const t: Trip = {
			id: `t-${Date.now()}`,
			role: "driver",
			from: draft.from as any,
			to: draft.to as any,
			departureISO: draft.when.toISOString(),
			price: draft.price,
			seats: draft.seats,
			status: "requested",
		};
		try { addTrip(t); } catch (e) {
			showToast({ type: 'error', title: 'Couldn\'t post', message: 'Try again in a moment.', duration: 3000 });
		}
		let feedRideId: string | null = null;
		try {
			feedRideId = addRide({
				origin: draft.from.name,
				destination: draft.to.name,
				dateISO: draft.when.toISOString(),
				seatsTotal: draft.seats,
				seatsLeft: draft.seats,
				price: draft.price,
				distanceKm: Math.round(kmBetween(draft.from, draft.to)),
				driver: { id: profile.id, name: profile.name, rating: 4.8, verified: profile.verified },
				status: 'open',
				saved: false,
          // persist policy to ride schema and mirror to amenities when applicable
          policy: draft.policy,
          amenities: [
            ...(draft.policy?.luggage ? ['luggage'] : []),
            ...(draft.policy?.music ? ['music'] : []),
          ] as any,
			});
		} catch (e) {
			showToast({ type: 'error', title: 'Feed update failed', message: 'Your trip was created, but the feed did not update.', duration: 4000 });
		}
		// Show success sheet with CTAs and a 10s undo toast
		setShowSuccess({ id: feedRideId || t.id });
		showToast({
			type: 'success',
			title: 'Ride posted',
			message: 'Your ride is now visible. You can undo for 10 seconds.',
			duration: 10000,
			actionLabel: 'Undo',
			onAction: () => {
				try { removeTrip(t.id); } catch {}
				if (feedRideId) {
					try { removeRide(feedRideId as any); } catch {}
				}
			},
			showProgress: true,
		});
	}

	const scheduleIfOpted = useCallback(async () => {
		try {
			if (remindMe && draft.when) {
				const ok = await scheduleReminder(
					draft.when.toISOString(),
					'Upcoming ride',
					'Departing in 15 minutes',
					15
				);
				if (ok) {
					showToast({ type: 'success', title: 'Reminder set', message: 'We\'ll remind you 15 minutes before departure.' });
				}
			}
		} catch {}
	}, [remindMe, draft.when]);

	// Passenger submit: redirect to feed search rather than posting a ride
	const setFilters = useStore(s => s.setFilters);
	const addRecentSearch = useStore(s => s.addRecentSearch);
	function submitPassengerRequest() {
		if (!draft.from || !draft.to || !draft.when) {
			showToast({ type: 'error', title: 'Incomplete', message: 'Fill origin, destination, and time.', duration: 3000 });
			return;
		}
		setFilters({ query: draft.to.name });
		addRecentSearch(draft.to.name);
		showToast({ type: 'success', title: 'Searching rides', message: `Looking for rides to ${draft.to.name}`, duration: 2500 });
			router.push('/(tabs)/home');
		reset();
	}

    return (
		<SafeAreaView style={{ flex:1, backgroundColor: colors.background }} edges={["left","right"]}>
			<KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex:1 }}>
				{/* Top App Header with dedicated Back button and role toggle */}
				<AppHeader
				  title={edit ? (isDriver ? 'Edit Ride' : 'Edit Request') : (isDriver ? 'Create a Ride' : 'Request a Ride')}
				  onBack={() => router.back()}
				  showRoleToggle
				/>
				<View style={{ paddingHorizontal:16, paddingTop:8 }}>
					<Text style={{ color: colors.textSecondary }}>
						{isDriver ? 'Driver' : 'Passenger'} • Step {step} of {totalSteps} • {stepLabels[activeIdx]}
					</Text>

									{/* Thin animated progress bar */}
									<View style={{ height: 6, marginTop: 8, borderRadius: 999, backgroundColor: (isDriver ? '#FBBF24' : colors.primary) + '30', overflow: 'hidden' }}>
										<MotiView
											from={{ width: '0%' }}
											animate={{ width: `${Math.max(1, Math.round((step / totalSteps) * 100))}%` }}
											transition={{ type: 'timing', duration: 300 }}
											style={{ height: '100%', backgroundColor: isDriver ? '#FBBF24' : colors.primary }}
										/>
									</View>

                    {/* Role toggle lives in AppHeader now to keep actions consistent across app */}

					{/* Labeled progress steps */}
					<View style={{ marginTop:12 }}>
										<View
							onLayout={(e)=>setStepsSegW(e.nativeEvent.layout.width)}
							style={{ position:'relative', flexDirection:'row', alignItems:'center', padding:4, borderRadius:999, borderWidth:1, borderColor: colors.border, backgroundColor: theme==='dark' ? '#111827' : '#eef2ff', gap:8 }}
						>
							{(() => {
								const GAP = 8; const innerW = Math.max(0, stepsSegW - 8); const segW = Math.max(0, (innerW - GAP * (stepLabels.length - 1)) / stepLabels.length);
								const tx = activeIdx * (segW + GAP);
								return (
									<MotiView from={{ translateX: 0 }} animate={{ translateX: tx }} transition={{ type:'timing', duration:220 }} style={{ position:'absolute', top:4, bottom:4, left:4, width: segW, borderRadius:999, backgroundColor: colors.primary }} />
								);
							})()}
											{stepLabels.map((label, i)=>{
								const active = i === activeIdx;
												return (
													<View key={label} style={{ flex:1, alignItems:'center', justifyContent:'center', paddingVertical:8 }}>
														<View style={{ flexDirection:'row', alignItems:'center', gap:6 }}>
															<Ionicons name={label==='Where'?'map':label==='When'?'time-outline':label==='Rules'?'options-outline':'checkmark-done-outline'} size={14} color={active ? '#fff' : colors.textSecondary} />
															<Text style={{ fontWeight:'800', color: active ? '#fff' : colors.textSecondary }}>{label}</Text>
														</View>
													</View>
												);
							})}
						</View>
					</View>
				</View>

							<View style={{ flex:1, paddingHorizontal:16, paddingTop:8 }}>
										{step === 1 && (
												<MotiView
													key={`step-${step}`}
													from={{ opacity: 0, translateX: dir === 'next' ? 24 : -24 }}
													animate={{ opacity: 1, translateX: 0 }}
													transition={{ type: 'timing', duration: 250 }}
												>
						<SectionCard title={isDriver ? "Where are you taking riders?" : "Where are you heading?"}>
							<View style={{ flexDirection:"row", flexWrap:"wrap", gap:8, marginBottom:8 }}>
								<Chip label="↻ Repeat last ride" onPress={repeatLastRide} />
							</View>
							<Text style={{ fontWeight:"600", marginBottom:6 }}>Pick-up</Text>
							<View style={{ flexDirection:"row", flexWrap:"wrap", gap:8 }}>
								{DEMO_PLACES.slice(0,5).map((p) => (
									<Chip key={`from-${p.id}`} label={p.name} active={draft.from?.id===p.id} onPress={()=>set({ from: p as any })} variant="button" />
								))}
								<Chip label="🗺️ Tap map" variant="button" onPress={()=>setShowMapFrom('from')} />
							</View>

							<Text style={{ fontWeight:"600", marginTop:12, marginBottom:6 }}>Drop-off</Text>
							<View style={{ flexDirection:"row", flexWrap:"wrap", gap:8 }}>
								{DEMO_PLACES.filter(p=>p.id!==draft.from?.id).slice(0,5).map((p) => (
									<Chip key={`to-${p.id}`} label={p.name} active={draft.to?.id===p.id} onPress={()=>set({ to: p as any })} variant="button" />
								))}
								<Chip label="🗺️ Tap map" variant="button" onPress={()=>setShowMapFrom('to')} />
							</View>

							<MiniRouteMap from={draft.from} to={draft.to} />

														{draft.from && draft.to && (
																<View style={{ marginTop:8 }}>
																		{(() => {
																			const km = kmBetween(draft.from!, draft.to!);
																			const mins = Math.round((km/45)*60);
																			return (
																				<Text style={{ color: colors.textSecondary }}>
																					{`${km.toFixed(1)} km • est. ${mins} min`}
																				</Text>
																			);
																		})()}
									<View style={{ flexDirection:"row", gap:8, marginTop:6 }}>
										{priceChoices(draft.from, draft.to).map((v,i) => (
												<Chip key={`price-${v}-${i}`} label={`$${v}`} active={draft.price===v} onPress={()=>set({ price: v })} variant="button" />
											))}
									</View>
																		{(() => {
																			const choices = priceChoices(draft.from!, draft.to!);
																			if (choices.length === 0) return null;
																			if (isDriver) {
																				const seats = Math.max(1, draft.seats ?? 3);
																				const payout = (draft.price ?? choices[Math.floor(choices.length/2)]) * seats;
																				return (
																					<Text style={{ marginTop:6, color: colors.textSecondary }}>{`Est. payout: $${payout} (${seats} seat${seats===1?'':'s'})`}</Text>
																				);
																			}
																			const min = Math.min(...choices);
																			const max = Math.max(...choices);
																			return (
																				<Text style={{ marginTop:6, color: colors.textSecondary }}>{`Fare range: $${min}–$${max}`}</Text>
																			);
																		})()}
								</View>
							)}
						</SectionCard>
						</MotiView>
					)}

										{step === 2 && (
												<MotiView
													key={`step-${step}`}
													from={{ opacity: 0, translateX: dir === 'next' ? 24 : -24 }}
													animate={{ opacity: 1, translateX: 0 }}
													transition={{ type: 'timing', duration: 250 }}
												>
						<SectionCard title={isDriver ? "When are you driving?" : "When do you want to go?"}>
							<Text style={{ color: colors.textSecondary, marginBottom:8 }}>Departure</Text>
							<View style={{ flexDirection:"row", flexWrap:"wrap", gap:8 }}>
								{quickTimes().map((d,i)=>(
									<Chip key={i} label={fmtTimeChip(d)} active={!!draft.when && sameMinute(draft.when, d)} onPress={()=>set({ when: d })} variant="button" />
								))}
								{/* Chip-style trigger for full picker */}
								<Chip label={draft.when ? `📅 ${fmtDateTime(draft.when)}` : "Pick date/time"} onPress={()=>setShowTime(true)} variant="button" />
							</View>

							<View style={{ flexDirection:"row", alignItems:"center", justifyContent:"space-between", marginTop:16 }}>
								<Text style={{ color: colors.textSecondary }}>Seats</Text>
								<Stepper value={draft.seats ?? 3} min={1} max={6} onChange={(v)=>set({ seats: v })} />
							</View>
						</SectionCard>
						</MotiView>
					)}

										{step === 3 && isDriver && (
												<MotiView
													key={`step-${step}`}
													from={{ opacity: 0, translateX: dir === 'next' ? 24 : -24 }}
													animate={{ opacity: 1, translateX: 0 }}
													transition={{ type: 'timing', duration: 250 }}
												>
						<SectionCard title="Price & rules">
							<View>
							<View style={{ flexDirection:"row", gap:8, flexWrap:"wrap" }}>
									{priceChoices(draft.from, draft.to).map((v,i) => (
										<Chip key={`price-${v}-${i}`} label={`$${v}`} active={draft.price===v} onPress={()=>set({ price: v })} variant="button" />
									))}
								</View>
							</View>
							<View style={{ marginTop:12, flexDirection:"row", flexWrap:"wrap", gap:8 }}>
								{(["5 min wait","10 min wait"]).map(lbl => (
									<Chip key={lbl} label={lbl} active={lbl.startsWith(String(draft.policy?.waitMins))} onPress={()=>set({ policy: { ...draft.policy!, waitMins: lbl.startsWith('5') ? 5 : 10 } })} variant="button" />
								))}
								{["Cancel 2h","Cancel 12h","Cancel 24h"].map(lbl => (
									<Chip key={lbl} label={lbl} active={lbl.includes(String(draft.policy?.cancelHrs))} onPress={()=>set({ policy: { ...draft.policy!, cancelHrs: (lbl.includes('2')?2:lbl.includes('12')?12:24) as 2|12|24 } })} variant="button" />
								))}
								<Chip label={draft.policy?.luggage ? "Luggage ✓" : "Luggage ✕"} onPress={()=>set({ policy: { ...draft.policy!, luggage: !draft.policy?.luggage } })} variant="button" />
					<Chip label={draft.policy?.music ? "Music ✓" : "Music ✕"} onPress={()=>set({ policy: { ...draft.policy!, music: !draft.policy?.music } })} variant="button" />
					<Chip label={draft.policy?.talkative === 'quiet' ? "Quiet" : "Chatty"} onPress={()=>set({ policy: { ...draft.policy!, talkative: (draft.policy?.talkative === 'quiet' ? 'chatty' : 'quiet') as any } })} variant="button" />
							</View>
						</SectionCard>
						</MotiView>
					)}

									{/* Review step: driver step 4; passenger step 3 */}
									{((isDriver && step === 4) || (!isDriver && step === 3)) && (
										<MotiView
											key={`step-${step}`}
											from={{ opacity: 0, translateX: dir === 'next' ? 24 : -24 }}
											animate={{ opacity: 1, translateX: 0 }}
											transition={{ type: 'timing', duration: 250 }}
										>
											<SectionCard title="Review">
												<View style={{ gap:6 }}>
													<MetaRow k="From" v={draft.from ? draft.from.name : "—"} />
													<MetaRow k="To" v={draft.to ? draft.to.name : "—"} />
													<MetaRow k="Departure" v={draft.when ? draft.when.toLocaleString() : "—"} />
													{isDriver ? (
														<MetaRow k="Seats / Price" v={`${draft.seats ?? 3} seats • $${draft.price ?? 0}/seat`} />
													) : (
														<MetaRow k="Seats needed" v={`${draft.seats ?? 1}`} />
													)}
													{draft.policy && isDriver && (
														<MetaRow
															k="Driver rules"
															v={`Wait ${draft.policy.waitMins}m • Cancel ${draft.policy.cancelHrs}h • ${draft.policy.luggage ? 'Luggage ✓' : 'Luggage ✕'} • ${draft.policy.music ? 'Music ✓' : 'Music ✕'} • ${draft.policy.talkative === 'quiet' ? 'Quiet' : 'Chatty'}`}
														/>
													)}
													<MiniRouteMap from={draft.from} to={draft.to} />
												</View>
											</SectionCard>
										</MotiView>
									)}
								</View>
								{/* Tactile bottom action bar */
								/* Back is now at the top AppHeader; this bar focuses on step navigation only */}
<View style={{ position:"absolute", left:16, right:16, bottom: fabBottomOffset(insets, 8), zIndex: 50 }}></View>
								<View style={{ position:"absolute", left:16, right:16, bottom: fabBottomOffset(insets, 8), zIndex: 50 }}>
									<View style={{
										backgroundColor: colors.surface,
										borderRadius: 16,
										paddingVertical: 8,
										paddingHorizontal: 10,
										flexDirection: 'row',
										justifyContent: 'space-between',
										alignItems: 'center',
										gap: 8,
										borderWidth: StyleSheet.hairlineWidth,
										borderColor: colors.border,
										shadowColor: '#000',
										shadowOpacity: 0.08,
										shadowRadius: 8,
										shadowOffset: { width: 0, height: 2 },
									}}>
																				{/* Left: Previous (hidden on step 1, keep spacer for balance) */}
																				{step > 1 ? (
																					<Pressable
																						onPress={async () => { await Haptics.selectionAsync(); setDir('prev'); setStep(step-1); }}
																						style={({ pressed }) => ({
																							height: 48,
																							paddingHorizontal: 14,
																							borderRadius: 999,
																							alignItems: 'center',
																							justifyContent: 'center',
																							flexDirection: 'row',
																							backgroundColor: colors.surface,
																							borderWidth: StyleSheet.hairlineWidth,
																							borderColor: colors.border,
																							transform: [{ scale: pressed ? 0.98 : 1 }],
																						})}
																						accessibilityLabel={'Previous'}
																					>
																						<Ionicons name="chevron-back" size={16} color={colors.text} />
																						<Text style={{ marginLeft: 8, color: colors.text, fontWeight: '800' }}>Previous</Text>
																					</Pressable>
																				) : (
																					<View style={{ width: 120 }} />
																				)}

										{/* Right: Next or Primary action */}
										{step < totalSteps ? (
																																<Pressable
																																		onPress={async () => { if ((step===1 && !canNext1) || (step===2 && !canNext2) || (isDriver && step===3 && !canNext3)) return; await Haptics.selectionAsync(); setDir('next'); setStep(step+1); }}
																																		style={({ pressed }) => ({
																																			height: 48,
																																			paddingHorizontal: 14,
																																			borderRadius: 999,
																																			alignItems: 'center',
																																			justifyContent: 'center',
																																			flexDirection: 'row',
																																			backgroundColor: colors.surface,
																																			borderWidth: StyleSheet.hairlineWidth,
																																			borderColor: colors.border,
																																			transform: [{ scale: pressed ? 0.98 : 1 }],
																																		})}
																																		accessibilityLabel="Next"
																																>
																																		<Text style={{ marginRight: 8, color: ((step===1 && !canNext1) || (step===2 && !canNext2) || (isDriver && step===3 && !canNext3)) ? colors.textSecondary : colors.text, fontWeight: '800' }}>Next</Text>
																																		<Ionicons name="chevron-forward" size={16} color={((step===1 && !canNext1) || (step===2 && !canNext2) || (isDriver && step===3 && !canNext3)) ? colors.textSecondary : colors.text} />
																																</Pressable>
										) : (
											<Pressable
												onPress={async () => { await Haptics.selectionAsync(); if (isDriver) { postRide(); await scheduleIfOpted(); } else { submitPassengerRequest(); } }}
												style={({ pressed }) => ({ height: 48, paddingHorizontal: 16, borderRadius: 999, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', backgroundColor: theme === 'dark' ? '#000000' : '#ffffff', transform: [{ scale: pressed ? 0.98 : 1 }], shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } })}
												accessibilityLabel={edit ? 'Save changes' : (isDriver ? 'Post ride' : 'Search rides')}
											>
												<Ionicons name={edit ? 'save' as any : (isDriver ? 'send' : 'search')} size={16} color={theme === 'dark' ? '#fff' : '#000'} />
												<Text style={{ marginLeft: 8, color: theme === 'dark' ? '#fff' : '#000', fontWeight: '800' }}>{edit ? 'Save changes' : (isDriver ? 'Post ride' : 'Search rides')}</Text>
											</Pressable>
										)}
									</View>
								</View>
								{/* Modals */}
						<>
							<DateTimeWheelModal visible={showTime} onClose={()=>setShowTime(false)} onPick={(d)=>set({ when: d })} />
							<MapPickModal visible={!!showMapFrom} onClose={()=>setShowMapFrom(null)} onPick={(c)=>{
								const place = { id: `p-${Date.now()}`, name: `Pinned ${showMapFrom==='from'?'start':'dest'}`, lat: c.lat, lng: c.lng } as Place;
								if (showMapFrom==='from') set({ from: place }); else set({ to: place });
							}} />
						</>
					</KeyboardAvoidingView>

						{/* Success Sheet */}
						<BottomSheet visible={!!showSuccess} onClose={() => setShowSuccess(null)} title="Ride created!">
							<View style={{ gap: 12 }}>
								<Text style={{ color: "#6b7280" }}>What would you like to do next?</Text>
	              <View style={{ flexDirection:'row', alignItems:'center', justifyContent:'space-between', paddingVertical:4 }}>
	                <Text style={{ color:'#111827', fontWeight:'700' }}>Remind me 15 min before</Text>
	                <SwitchLike checked={remindMe} onToggle={()=>setRemindMe(v=>!v)} />
	              </View>
								<TouchableOpacity
									onPress={async () => { await scheduleIfOpted(); setShowSuccess(null); router.push('/(tabs)/trips'); }}
									style={{ padding: 14, borderRadius: 12, backgroundColor: "#2563eb" }}
								>
									<Text style={{ color: '#fff', fontWeight: '800', textAlign: 'center' }}>Manage requests</Text>
								</TouchableOpacity>
								<TouchableOpacity
									onPress={async () => {
										await scheduleIfOpted();
										if (showSuccess?.id) {
											setShowSuccess(null);
											router.push(`/(tabs)/ride/${showSuccess.id}`);
										}
									}}
									style={{ padding: 14, borderRadius: 12, backgroundColor: '#e5e7eb' }}
								>
									<Text style={{ color: '#111827', fontWeight: '700', textAlign: 'center' }}>View ride</Text>
								</TouchableOpacity>
								<TouchableOpacity
									onPress={async () => {
										await scheduleIfOpted();
										setShowSuccess(null);
										const ride = {
											id: showSuccess?.id || '',
											origin: draft.from?.name || '',
											destination: draft.to?.name || '',
											dateISO: draft.when?.toISOString() || new Date().toISOString(),
											price: draft.price || 0,
											seatsLeft: draft.seats || 0,
										};
										shareRide(ride);
									}}
									style={{ padding: 14, borderRadius: 12, backgroundColor: '#e5e7eb' }}
								>
									<Text style={{ color: '#111827', fontWeight: '700', textAlign: 'center' }}>Share ride</Text>
								</TouchableOpacity>
							</View>
						</BottomSheet>
				</SafeAreaView>
			);
}

function MetaRow({k, v}:{k:string; v:string}) {
	return (
		<View style={{ flexDirection:"row", justifyContent:"space-between", paddingVertical:6 }}>
			<Text style={{ color:"#6b7280" }}>{k}</Text>
			<Text style={{ fontWeight:"600", marginLeft:12, flexShrink:1, textAlign:"right" }}>{v}</Text>
		</View>
	);
}
function addMinutes(d: Date, mins: number) { const nd = new Date(d); nd.setMinutes(d.getMinutes() + mins); return nd; }
function addDays(d: Date, days: number) { const nd = new Date(d); nd.setDate(d.getDate() + days); return nd; }
function setHour(d: Date, hour: number) { const nd = new Date(d); nd.setHours(hour, 0, 0, 0); return nd; }
function sameMinute(a?: Date, b?: Date) { return !!a && !!b && Math.abs(a.getTime() - b.getTime()) < 60 * 1000; }
function fmtTimeChip(d: Date) { return d.toLocaleString(undefined, { hour: 'numeric', minute: '2-digit', weekday: 'short' }); }
function fmtDateTime(d: Date) {
  const date = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return `${date} • ${time}`;
}
function quickTimes() { const now = new Date(); return [addMinutes(now, 0), addMinutes(now, 15), addMinutes(now, 30), setHour(now, 18), setHour(now, 19), addDays(setHour(now, 8), 1)]; }
function priceChoices(from?: Place, to?: Place) {
	if (!from || !to) return [];
	const km = kmBetween(from, to);
	const base = Math.round(suggestPrice(km));
	const options = [Math.max(5, Math.round(base * 0.85)), base, Math.round(base * 1.15)];
	const unique = Array.from(new Set(options));
	unique.sort((a,b)=>a-b);
	return unique;
}

// Minimal inline toggle to avoid external dependencies
function SwitchLike({ checked, onToggle }:{ checked: boolean; onToggle: () => void }) {
	return (
		<TouchableOpacity onPress={onToggle} style={{ width: 48, height: 28, borderRadius: 14, backgroundColor: checked ? '#22c55e' : '#d1d5db', padding: 2, justifyContent: 'center' }}>
			<View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff', transform: [{ translateX: checked ? 20 : 0 }] }} />
		</TouchableOpacity>
	);
}
