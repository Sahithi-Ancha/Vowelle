
import { useEffect, useState } from "react";
import { MessageCircle, Send, ArrowLeft, Tag, Check, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

export default function Messages() {
  const navigate = useNavigate();

  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("vowelle_user") || "null");
    } catch {
      return null;
    }
  });

  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [offers, setOffers] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [packages, setPackages] = useState([]);

  const [offerDetails, setOfferDetails] = useState("");
  const [packageId, setPackageId] = useState("");
  const [additionalPrice, setAdditionalPrice] = useState("0");
  const [customPrice, setCustomPrice] = useState("");

  const isVendor = user?.role === "vendor";

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    loadConversations();
  }, []);

  async function loadConversations() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API}/api/conversations/user/${user.user_id}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load conversations");
      }

      setConversations(data);

      if (selected) {
        const updated = data.find(
          (item) => item.conversation_id === selected.conversation_id
        );
        if (updated) setSelected(updated);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function openConversation(conversation) {
    setSelected(conversation);
    setMessages([]);
    setOffers([]);

    try {
      const [messageResponse, offerResponse] = await Promise.all([
        fetch(
          `${API}/api/conversations/${conversation.conversation_id}/messages?user_id=${user.user_id}`
        ),
        fetch(
          `${API}/api/conversations/${conversation.conversation_id}/offers?user_id=${user.user_id}`
        ),
      ]);

      const messageData = await messageResponse.json();
      const offerData = await offerResponse.json();

      if (!messageResponse.ok) {
        throw new Error(messageData.message || "Could not load messages");
      }

      if (!offerResponse.ok) {
        throw new Error(offerData.message || "Could not load offers");
      }

      setMessages(messageData);
      setOffers(offerData);

      if (isVendor) {
        const vendorResponse = await fetch(`${API}/api/vendors`);
        const vendorData = await vendorResponse.json();

        const currentVendor = vendorData.find(
          (item) => item.vendor_id === conversation.vendor_id
        );

        setPackages(currentVendor?.packages || []);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function sendMessage(e) {
    e.preventDefault();

    if (!messageText.trim() || !selected) return;

    try {
      const response = await fetch(
        `${API}/api/conversations/${selected.conversation_id}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sender_id: user.user_id,
            message_text: messageText.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Message could not be sent");
      }

      setMessageText("");
      await openConversation(selected);
      await loadConversations();
    } catch (err) {
      setError(err.message);
    }
  }

  async function sendOffer(e) {
    e.preventDefault();

    if (!offerDetails.trim()) {
      setError("Please describe the customization.");
      return;
    }

    if (!packageId && customPrice === "") {
      setError("Enter a final price for a custom quote.");
      return;
    }

    try {
      const response = await fetch(
        `${API}/api/conversations/${selected.conversation_id}/offers`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vendor_user_id: user.user_id,
            package_id: packageId || null,
            customization_details: offerDetails,
            additional_price: Number(additionalPrice),
            final_price: customPrice === "" ? null : Number(customPrice),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Offer could not be sent");
      }

      setOfferDetails("");
      setPackageId("");
      setAdditionalPrice("0");
      setCustomPrice("");
      setError("");
      await openConversation(selected);
    } catch (err) {
      setError(err.message);
    }
  }

  async function respondToOffer(offerId, status) {
    try {
      const response = await fetch(`${API}/api/offers/${offerId}/respond`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.user_id,
          status,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update offer");
      }

      await openConversation(selected);
    } catch (err) {
      setError(err.message);
    }
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#F7F2EA] text-[#292522]">
      <header className="border-b border-[#e7dcd0] bg-[#F7F2EA] px-5 py-5 md:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <button
            onClick={() => navigate(isVendor ? "/vendor-dashboard" : "/customer-dashboard")}
            className="flex items-center gap-2 text-sm text-[#6e5a57] hover:text-[#521D32]"
          >
            <ArrowLeft size={18} /> Dashboard
          </button>

          <h1 className="text-2xl font-serif font-semibold tracking-wide text-[#521D32]">
            Vowelle
          </h1>

          <span className="text-sm text-[#8b7770]">
            {isVendor ? "Vendor messages" : "Your conversations"}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 md:px-8">
        <div className="mb-7">
          <p className="text-xs uppercase tracking-[0.25em] text-[#B17C7E]">
            Stay connected
          </p>
          <h2 className="mt-2 text-3xl font-serif text-[#521D32]">
            Messages
          </h2>
          <p className="mt-2 text-sm text-[#786b65]">
            Discuss your requirements and finalize the details directly.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
            <button onClick={() => setError("")} className="ml-3 underline">
              Dismiss
            </button>
          </div>
        )}

        <div className="grid min-h-[620px] overflow-hidden rounded-2xl border border-[#e6d9cd] bg-white shadow-sm md:grid-cols-[320px_1fr]">
          {/* Conversation list */}
          <aside className={`border-r border-[#eee4da] ${selected ? "hidden md:block" : "block"}`}>
            <div className="flex items-center justify-between border-b border-[#eee4da] p-5">
              <h3 className="font-serif text-lg text-[#521D32]">
                Conversations
              </h3>
              <button
                onClick={loadConversations}
                className="text-xs text-[#9b6b70] underline"
              >
                Refresh
              </button>
            </div>

            {loading ? (
              <p className="p-5 text-sm text-[#887a72]">Loading conversations...</p>
            ) : conversations.length === 0 ? (
              <div className="p-7 text-center">
                <MessageCircle className="mx-auto mb-3 text-[#C58E91]" size={30} />
                <p className="font-medium text-[#521D32]">No conversations yet</p>
                <p className="mt-2 text-sm text-[#887a72]">
                  {isVendor
                    ? "Customer enquiries will appear here."
                    : "Message a vendor from their details page to get started."}
                </p>
                {!isVendor && (
                  <button
                    onClick={() => navigate("/explore-vendors")}
                    className="mt-4 text-sm font-medium text-[#9b5966] underline"
                  >
                    Explore vendors
                  </button>
                )}
              </div>
            ) : (
              conversations.map((conversation) => (
                <button
                  key={conversation.conversation_id}
                  onClick={() => openConversation(conversation)}
                  className={`w-full border-b border-[#f1e9e2] p-5 text-left transition hover:bg-[#faf5f0] ${
                    selected?.conversation_id === conversation.conversation_id
                      ? "bg-[#f8f0ec]"
                      : ""
                  }`}
                >
                  <p className="font-medium text-[#521D32]">
                    {isVendor
                      ? conversation.customer_name
                      : conversation.vendor_name}
                  </p>
                  <p className="mt-1 truncate text-sm text-[#887a72]">
                    {conversation.last_message || "Start the conversation"}
                  </p>
                </button>
              ))
            )}
          </aside>

          {/* Chat area */}
          <section className={`${selected ? "block" : "hidden md:flex"} min-w-0 flex-col`}>
            {!selected ? (
              <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                <MessageCircle size={44} className="mb-4 text-[#C58E91]" />
                <h3 className="font-serif text-xl text-[#521D32]">
                  Your conversations, all in one place
                </h3>
                <p className="mt-2 max-w-sm text-sm text-[#887a72]">
                  Select a conversation to view messages and package offers.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 border-b border-[#eee4da] p-5">
                  <button
                    className="md:hidden"
                    onClick={() => setSelected(null)}
                    aria-label="Back to conversations"
                  >
                    <ArrowLeft size={20} />
                  </button>
                  <div>
                    <h3 className="font-serif text-lg text-[#521D32]">
                      {isVendor
                        ? selected.customer_name
                        : selected.vendor_name}
                    </h3>
                    <p className="text-xs text-[#887a72]">
                      {selected.package_id
                        ? `Package enquiry · Package #${selected.package_id}`
                        : "General enquiry"}
                    </p>
                  </div>
                </div>

                <div className="flex-1 space-y-5 overflow-y-auto bg-[#fcfaf7] p-5">
                  {messages.map((message) => {
                    const mine = message.sender_id === user.user_id;

                    return (
                      <div
                        key={message.message_id}
                        className={`flex ${mine ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                            mine
                              ? "rounded-br-sm bg-[#521D32] text-white"
                              : "rounded-bl-sm border border-[#eadfd5] bg-white text-[#403632]"
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{message.message_text}</p>
                          <p className={`mt-2 text-[10px] ${mine ? "text-[#e7cbd0]" : "text-[#a08e86]"}`}>
                            {message.created_at
                              ? new Date(message.created_at).toLocaleString()
                              : ""}
                          </p>
                        </div>
                      </div>
                    );
                  })}

                  {offers.map((offer) => (
                    <div
                      key={offer.offer_id}
                      className="mx-auto max-w-md rounded-xl border border-[#dfc8b9] bg-[#fffaf5] p-5"
                    >
                      <div className="mb-3 flex items-center gap-2 text-[#8c5360]">
                        <Tag size={17} />
                        <span className="text-sm font-semibold">Custom package offer</span>
                      </div>

                      <p className="whitespace-pre-wrap text-sm text-[#574943]">
                        {offer.customization_details}
                      </p>

                      <div className="my-4 border-t border-[#eadfd5] pt-3 text-sm">
                        {offer.original_price !== null && (
                          <p className="flex justify-between">
                            Original price <span>₹{offer.original_price.toLocaleString("en-IN")}</span>
                          </p>
                        )}
                        <p className="mt-1 flex justify-between">
                          Additional charges <span>₹{offer.additional_price.toLocaleString("en-IN")}</span>
                        </p>
                        <p className="mt-3 flex justify-between font-semibold text-[#521D32]">
                          Final quoted price
                          <span>₹{offer.final_price.toLocaleString("en-IN")}</span>
                        </p>
                      </div>

                      <p className="mb-3 text-xs text-[#887a72]">
                        Offer status: <strong>{offer.status}</strong>
                      </p>

                      {!isVendor && offer.status === "Pending" && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => respondToOffer(offer.offer_id, "Accepted")}
                            className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#521D32] px-3 py-2 text-sm text-white"
                          >
                            <Check size={15} /> Accept
                          </button>
                          <button
                            onClick={() => respondToOffer(offer.offer_id, "Declined")}
                            className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-[#d8c7bb] px-3 py-2 text-sm text-[#6d5650]"
                          >
                            <X size={15} /> Decline
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Vendor custom offer form */}
                {isVendor && (
                  <form onSubmit={sendOffer} className="border-t border-[#eee4da] bg-[#fffaf6] p-4">
                    <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#521D32]">
                      <Tag size={16} /> Send a custom package offer
                    </p>

                    <select
                      value={packageId}
                      onChange={(e) => setPackageId(e.target.value)}
                      className="mb-3 w-full rounded-lg border border-[#e5d8ce] bg-white p-3 text-sm"
                    >
                      <option value="">Custom quote (no existing package)</option>
                      {packages.map((item) => (
                        <option key={item.package_id} value={item.package_id}>
                          {item.package_name} — ₹{Number(item.price).toLocaleString("en-IN")}
                        </option>
                      ))}
                    </select>

                    <textarea
                      value={offerDetails}
                      onChange={(e) => setOfferDetails(e.target.value)}
                      placeholder="Describe the customizations and included services..."
                      rows={3}
                      className="mb-3 w-full rounded-lg border border-[#e5d8ce] bg-white p-3 text-sm outline-none focus:border-[#9b5966]"
                    />

                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="number"
                        min="0"
                        value={additionalPrice}
                        onChange={(e) => setAdditionalPrice(e.target.value)}
                        placeholder="Additional charges"
                        className="min-w-0 rounded-lg border border-[#e5d8ce] p-3 text-sm"
                      />

                      <input
                        type="number"
                        min="0"
                        value={customPrice}
                        onChange={(e) => setCustomPrice(e.target.value)}
                        disabled={Boolean(packageId)}
                        placeholder={packageId ? "Calculated from package" : "Final quoted price"}
                        className="min-w-0 rounded-lg border border-[#e5d8ce] p-3 text-sm disabled:bg-[#f3eee9]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="mt-3 rounded-lg bg-[#521D32] px-5 py-2.5 text-sm text-white hover:bg-[#6a2c43]"
                    >
                      Send offer
                    </button>
                  </form>
                )}

                {/* Message composer */}
                <form onSubmit={sendMessage} className="flex gap-3 border-t border-[#eee4da] bg-white p-4">
                  <input
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Write a message..."
                    className="min-w-0 flex-1 rounded-full border border-[#e5d8ce] px-5 py-3 text-sm outline-none focus:border-[#9b5966]"
                  />
                  <button
                    type="submit"
                    disabled={!messageText.trim()}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#521D32] text-white disabled:opacity-40"
                    aria-label="Send message"
                  >
                    <Send size={18} />
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
