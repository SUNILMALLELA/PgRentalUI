import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllPgs, searchPgs } from "../services/pgService";
import EmptyState from "../../../components/EmptyState";
import ErrorBanner from "../../../components/ErrorBanner";

/* PG Images */
import pg1 from "../../../assets/Image1.jpg";
import pg2 from "../../../assets/Image2.jpg";
import pg3 from "../../../assets/Image3.jpg";
import pg4 from "../../../assets/Image4.jpg";
import pg5 from "../../../assets/Image5.jpg";
import pg6 from "../../../assets/Image6.jpg";

const PG_IMAGES = [pg1, pg2, pg3, pg4, pg5, pg6];

const GENDER_CONFIG = {
  MALE: { label: "Male only", bg: "#DBEAFE", color: "#1d4ed8" },
  FEMALE: { label: "Female only", bg: "#FCE7F3", color: "#9d174d" },
  ANY: { label: "Any gender", bg: "#EEF2FF", color: "#3730a3" },
};

function SkeletonCard() {
  return (
    <div style={S.card}>
      <div
        style={{
          ...S.cardImg,
          background: "#f3f4f6",
          animation: "pgPulse 1.5s ease-in-out infinite",
        }}
      />
      <div style={{ padding: "14px 16px" }}>
        {[80, 55, 100, 60].map((w, i) => (
          <div
            key={i}
            style={{
              height: 12,
              width: `${w}%`,
              borderRadius: 6,
              background: "#f3f4f6",
              marginBottom: 10,
              animation: "pgPulse 1.5s ease-in-out infinite",
              animationDelay: `${i * 0.1}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

function PgCard({ pg, index, onView }) {
  const [hovered, setHovered] = useState(false);

  const gender =
    GENDER_CONFIG[pg.genderPreference] || GENDER_CONFIG.ANY;

  return (
    <div
      style={{
        ...S.card,
        ...(hovered ? S.cardHover : {}),
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image Section */}
      <div style={{ position: "relative", overflow: "hidden" }}>
        <img
          src={PG_IMAGES[index % PG_IMAGES.length]}
          alt={pg.title}
          style={{
            width: "100%",
            height: 168,
            objectFit: "cover",
          }}
        />

        {/* Overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top,rgba(0,0,0,.18) 0%,transparent 60%)",
          }}
        />

        {/* Gender Badge */}
        <div
          style={{
            ...S.badge,
            background: gender.bg,
            color: gender.color,
            position: "absolute",
            top: 10,
            right: 10,
          }}
        >
          {gender.label}
        </div>
      </div>

      {/* Card Content */}
      <div style={{ padding: "14px 16px 16px" }}>
        <div style={S.cardTitle}>{pg.title}</div>

        <div style={S.cardLoc}>📍 {pg.location}</div>

        <div style={S.cardDesc}>{pg.description}</div>

        <div style={S.cardFooter}>
          <span
            style={{
              fontWeight: 600,
              fontSize: 16,
              color: "#374151",
            }}
          >
            ₹{Number(pg.price).toLocaleString("en-IN")}/mo
          </span>

          <button
            onClick={() => onView(pg.id)}
            style={S.btnPrimary}
          >
            View PG →
          </button>
        </div>
      </div>
    </div>
  );
}

export default function BrowsePgs() {
  const [pgs, setPgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    location: "",
    gender: "",
    minPrice: "",
    maxPrice: "",
  });

  const [activeCount, setActiveCount] = useState(0);

  const navigate = useNavigate();

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await getAllPgs();
      setPgs(res.data);
    } catch {
      setError("Failed to load listings. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    setError(null);

    try {
      const cleaned = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== "")
      );

      const res = await searchPgs(cleaned);

      setPgs(res.data);

      setActiveCount(Object.keys(cleaned).length);
    } catch {
      setError("Search failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFilters({
      location: "",
      gender: "",
      minPrice: "",
      maxPrice: "",
    });

    setActiveCount(0);

    fetchAll();
  };

  return (
    <div style={S.page}>
      <style>
        {`
          @keyframes pgPulse {
            0%,100% { opacity:1 }
            50% { opacity:.5 }
          }

          @keyframes fadeIn {
            from {
              opacity:0;
              transform:translateY(8px)
            }

            to {
              opacity:1;
              transform:none
            }
          }

          .pg-card-anim {
            animation:fadeIn .35s ease forwards
          }
        `}
      </style>

      {/* Header */}
      <div style={S.pageHeader}>
        <div>
          <h1 style={S.pageTitle}>Find Your Ideal PG</h1>

          <p style={S.pageSubtitle}>
            {loading
              ? "Loading…"
              : `${pgs.length} PGs available`}
          </p>
        </div>

        <button
          onClick={() => setShowFilters((v) => !v)}
          style={S.btnOutline}
        >
          Filters

          {activeCount > 0 && (
            <span
              style={{
                background: "#3730a3",
                color: "#fff",
                borderRadius: 99,
                padding: "0 6px",
                fontSize: 11,
                marginLeft: 4,
              }}
            >
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {/* Search */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
        <input
          type="text"
          placeholder="Search by location, PG name…"
          value={filters.location}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              location: e.target.value,
            }))
          }
          onKeyDown={(e) =>
            e.key === "Enter" && handleSearch()
          }
          style={{
            flex: 1,
            padding: "10px 14px",
            borderRadius: 10,
            border: "1px solid #e5e7eb",
            fontSize: 14,
            color: "#111827",
            background: "#fff",
            outline: "none",
          }}
        />

        <button
          onClick={handleSearch}
          style={S.btnPrimary}
        >
          Search
        </button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div
          style={{
            background: "#fff",
            border: "1px solid #e5e7eb",
            borderRadius: 12,
            padding: "20px 24px",
            marginBottom: 20,
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit,minmax(180px,1fr))",
              gap: 16,
            }}
          >
            {/* Gender */}
            <div>
              <label style={S.filterLabel}>
                Gender preference
              </label>

              <select
                value={filters.gender}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    gender: e.target.value,
                  }))
                }
                style={S.filterInput}
              >
                <option value="">Any gender</option>
                <option value="MALE">Male only</option>
                <option value="FEMALE">Female only</option>
              </select>
            </div>

            {/* Min Price */}
            <div>
              <label style={S.filterLabel}>
                Min price (₹/mo)
              </label>

              <input
                type="number"
                placeholder="e.g. 3000"
                value={filters.minPrice}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    minPrice: e.target.value,
                  }))
                }
                style={S.filterInput}
              />
            </div>

            {/* Max Price */}
            <div>
              <label style={S.filterLabel}>
                Max price (₹/mo)
              </label>

              <input
                type="number"
                placeholder="e.g. 15000"
                value={filters.maxPrice}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    maxPrice: e.target.value,
                  }))
                }
                style={S.filterInput}
              />
            </div>
          </div>

          <div
            style={{
              display: "flex",
              gap: 10,
              marginTop: 16,
            }}
          >
            <button
              onClick={handleSearch}
              style={S.btnPrimary}
            >
              Apply filters
            </button>

            <button
              onClick={handleReset}
              style={S.btnOutline}
            >
              Reset all
            </button>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <ErrorBanner
          message={error}
          onRetry={fetchAll}
        />
      )}

      {/* PG Cards */}
      <div style={S.grid}>
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))
        ) : pgs.length === 0 ? (
          <div style={{ gridColumn: "1/-1" }}>
            <EmptyState
              title="No PGs found"
              sub="Try adjusting your filters."
              action={{
                label: "Clear filters",
                onClick: handleReset,
              }}
            />
          </div>
        ) : (
          pgs.map((pg, i) => (
            <div
              key={pg.id}
              className="pg-card-anim"
              style={{
                animationDelay: `${i * 0.05}s`,
              }}
            >
              <PgCard
                pg={pg}
                index={i}
                onView={(id) =>
                  navigate(`/home/view/${id}`)
                }
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const S = {
  page: {
    padding: "28px 32px",
    maxWidth: 1200,
    margin: "0 auto",
    fontFamily: "'DM Sans',system-ui,sans-serif",
  },

  pageHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },

  pageTitle: {
    fontSize: 24,
    fontWeight: 600,
    color: "#111827",
    margin: 0,
  },

  pageSubtitle: {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 4,
  },

  filterLabel: {
    fontSize: 12,
    fontWeight: 500,
    color: "#6b7280",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
    display: "block",
    marginBottom: 6,
  },

  filterInput: {
    padding: "8px 12px",
    borderRadius: 8,
    border: "1px solid #e5e7eb",
    fontSize: 14,
    color: "#111827",
    background: "#f9fafb",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  },

  grid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fill,minmax(290px,1fr))",
    gap: 18,
  },

  card: {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    overflow: "hidden",
    transition:
      "border-color .15s, box-shadow .15s, transform .15s",
    cursor: "pointer",
  },

  cardHover: {
    border: "1px solid #a5b4fc",
    boxShadow: "0 4px 24px rgba(99,102,241,.10)",
    transform: "translateY(-2px)",
  },

  cardImg: {
    width: "100%",
    height: 168,
  },

  cardTitle: {
    fontSize: 15,
    fontWeight: 600,
    color: "#111827",
    marginBottom: 5,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },

  cardLoc: {
    fontSize: 13,
    color: "#6b7280",
    marginBottom: 8,
  },

  cardDesc: {
    fontSize: 13,
    color: "#6b7280",
    lineHeight: 1.55,
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
    marginBottom: 14,
  },

  cardFooter: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12,
    borderTop: "1px solid #f3f4f6",
  },

  badge: {
    fontSize: 11,
    fontWeight: 500,
    padding: "3px 9px",
    borderRadius: 99,
  },

  btnPrimary: {
    background: "#3730a3",
    color: "#fff",
    border: "none",
    padding: "8px 18px",
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 500,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
  },

  btnOutline: {
    background: "#fff",
    color: "#374151",
    border: "1px solid #e5e7eb",
    padding: "8px 16px",
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 500,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
  },
};