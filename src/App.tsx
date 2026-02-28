import { useState, useEffect, useCallback } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { v4 as uuidv4 } from 'uuid'
import {
  GripVertical,
  Plus,
  Trash2,
  Download,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  Save,
  Copy,
  Check,
  Info
} from 'lucide-react'
import './App.css'

// Types
interface JDItem {
  id: string
  name: string
}

interface JDCategory extends JDItem {
  items: JDItem[]
}

interface JDArea extends JDItem {
  categories: JDCategory[]
}

type OutputFormat = 'markdown' | 'plain' | 'csv' | 'shell'

// Default data
const defaultData: JDArea[] = [
  {
    id: uuidv4(),
    name: 'System',
    categories: [
      { id: uuidv4(), name: 'Meta', items: [] },
      { id: uuidv4(), name: 'Archive', items: [] },
    ]
  },
  {
    id: uuidv4(),
    name: 'Work',
    categories: [
      { id: uuidv4(), name: 'Projects', items: [] },
      { id: uuidv4(), name: 'Meetings', items: [] },
      { id: uuidv4(), name: 'Admin', items: [] },
    ]
  },
  {
    id: uuidv4(),
    name: 'Personal',
    categories: [
      { id: uuidv4(), name: 'Finance', items: [] },
      { id: uuidv4(), name: 'Health', items: [] },
      { id: uuidv4(), name: 'Learning', items: [] },
    ]
  }
]

// Sortable Item Component
interface SortableItemProps {
  id: string
  children: React.ReactNode
  isActive?: boolean
}

function SortableItem({ id, children, isActive }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    position: 'relative' as const,
    zIndex: isDragging ? 1000 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`sortable-item ${isActive ? 'is-active' : ''}`}
    >
      <div className="drag-handle" {...attributes} {...listeners}>
        <GripVertical size={16} />
      </div>
      <div className="sortable-content">{children}</div>
    </div>
  )
}

// Category Item Component
interface CategoryItemProps {
  category: JDCategory
  areaIndex: number
  categoryIndex: number
  startNumber: number
  areaSize: number
  onNameChange: (areaId: string, categoryId: string, newName: string) => void
  onDelete: (areaId: string, categoryId: string) => void
  onAddItem: (areaId: string, categoryId: string) => void
  onDeleteItem: (areaId: string, categoryId: string, itemId: string) => void
  onItemNameChange: (areaId: string, categoryId: string, itemId: string, newName: string) => void
  areaId: string
}

function CategoryItem({
  category,
  areaIndex,
  categoryIndex,
  startNumber,
  areaSize,
  onNameChange,
  onDelete,
  onAddItem,
  onDeleteItem,
  onItemNameChange,
  areaId
}: CategoryItemProps) {
  const [isExpanded, setIsExpanded] = useState(true)

  // Calculate area number based on startNumber, areaIndex and areaSize
  const areaNumber = startNumber + (areaIndex * areaSize)
  // Category number: area base + categoryIndex + 1 (e.g., 101, 102, etc.)
  const categoryNumber = areaNumber + categoryIndex + 1

  return (
    <div className="category-item">
      <div className="category-header">
        <button className="expand-btn" onClick={() => setIsExpanded(!isExpanded)}>
          {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>
        <span className="category-number">{categoryNumber}</span>
        <input
          type="text"
          className="name-input category-name"
          value={category.name}
          onChange={(e) => onNameChange(areaId, category.id, e.target.value)}
          placeholder="Category name..."
        />
        <button className="icon-btn delete-btn" onClick={() => onDelete(areaId, category.id)} title="Delete category">
          <Trash2 size={14} />
        </button>
      </div>

      {isExpanded && (
        <div className="items-list">
          {category.items.map((item, itemIndex) => (
            <div key={item.id} className="item-row">
              <span className="item-number">{categoryNumber}.{String(itemIndex + 1).padStart(2, '0')}</span>
              <input
                type="text"
                className="name-input item-name"
                value={item.name}
                onChange={(e) => onItemNameChange(areaId, category.id, item.id, e.target.value)}
                placeholder="Item name..."
              />
              <button className="icon-btn delete-btn" onClick={() => onDeleteItem(areaId, category.id, item.id)} title="Delete item">
                <Trash2 size={12} />
              </button>
            </div>
          ))}
          <button className="add-item-btn" onClick={() => onAddItem(areaId, category.id)}>
            <Plus size={12} /> Add Item
          </button>
        </div>
      )}
    </div>
  )
}

// Area Component
interface AreaProps {
  area: JDArea
  areaIndex: number
  startNumber: number
  areaSize: number
  onNameChange: (areaId: string, newName: string) => void
  onDelete: (areaId: string) => void
  onAddCategory: (areaId: string) => void
  onCategoryChange: (areaId: string, categoryId: string, newName: string) => void
  onDeleteCategory: (areaId: string, categoryId: string) => void
  onAddItem: (areaId: string, categoryId: string) => void
  onDeleteItem: (areaId: string, categoryId: string, itemId: string) => void
  onItemNameChange: (areaId: string, categoryId: string, itemId: string, newName: string) => void
}

function Area({
  area,
  areaIndex,
  startNumber,
  areaSize,
  onNameChange,
  onDelete,
  onAddCategory,
  onCategoryChange,
  onDeleteCategory,
  onAddItem,
  onDeleteItem,
  onItemNameChange
}: AreaProps) {
  const [isExpanded, setIsExpanded] = useState(true)

  // Calculate area number based on startNumber, areaIndex and areaSize
  const areaNumber = startNumber + (areaIndex * areaSize)
  const areaRange = `${areaNumber}-${areaNumber + areaSize - 1}`

  return (
    <div className="area-item">
      <div className="area-header">
        <button className="expand-btn" onClick={() => setIsExpanded(!isExpanded)}>
          {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
        </button>
        <div className="area-badge">
          <span className="area-range">{areaRange}</span>
        </div>
        <input
          type="text"
          className="name-input area-name"
          value={area.name}
          onChange={(e) => onNameChange(area.id, e.target.value)}
          placeholder="Area name..."
        />
        <button className="icon-btn delete-btn" onClick={() => onDelete(area.id)} title="Delete area">
          <Trash2 size={16} />
        </button>
      </div>

      {isExpanded && (
        <div className="categories-list">
          {area.categories.map((category, categoryIndex) => (
            <CategoryItem
              key={category.id}
              category={category}
              areaIndex={areaIndex}
              categoryIndex={categoryIndex}
              startNumber={startNumber}
              areaSize={areaSize}
              onNameChange={onCategoryChange}
              onDelete={onDeleteCategory}
              onAddItem={onAddItem}
              onDeleteItem={onDeleteItem}
              onItemNameChange={onItemNameChange}
              areaId={area.id}
            />
          ))}
          <button className="add-category-btn" onClick={() => onAddCategory(area.id)}>
            <Plus size={14} /> Add Category
          </button>
        </div>
      )}
    </div>
  )
}

// Main App Component
function App() {
  const [areas, setAreas] = useState<JDArea[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('markdown')
  const [copied, setCopied] = useState(false)
  const [saved, setSaved] = useState(false)
  const [startNumber, setStartNumber] = useState(100)
  const [areaSize, setAreaSize] = useState(100) // Numbers per area

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  // Auto-set areaSize based on startNumber (only on initial load)
  useEffect(() => {
    if (startNumber >= 100) {
      setAreaSize(100)
    } else {
      setAreaSize(10)
    }
  }, [startNumber])

  // Load from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('jd-index-data')
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData)
        setAreas(parsed.areas || [])
        setStartNumber(parsed.startNumber || 100)
        if (parsed.areaSize) {
          setAreaSize(parsed.areaSize)
        }
      } catch (e) {
        console.error('Failed to load data', e)
        setAreas(defaultData)
      }
    } else {
      setAreas(defaultData)
    }
  }, [])

  // Save to localStorage
  const saveData = useCallback(() => {
    localStorage.setItem('jd-index-data', JSON.stringify({ areas, startNumber, areaSize }))
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }, [areas, startNumber, areaSize])

  // Auto-save with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (areas.length > 0) {
        saveData()
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [areas, saveData])

  // Generate output
  const generateOutput = useCallback((): string => {
    let output = ''

    areas.forEach((area, areaIndex) => {
      // Calculate area number based on startNumber, areaIndex and areaSize
      const areaNum = startNumber + (areaIndex * areaSize)

      if (outputFormat === 'markdown') {
        output += `## ${areaNum} ${area.name}\n\n`
      } else if (outputFormat === 'plain') {
        output += `${areaNum}  ${area.name}\n`
      }

      area.categories.forEach((category, categoryIndex) => {
        // Category number: area base + categoryIndex + 1 (e.g., 101, 102, etc.)
        const categoryNum = areaNum + categoryIndex + 1

        if (outputFormat === 'markdown') {
          output += `### ${categoryNum} ${category.name}\n\n`
        } else if (outputFormat === 'plain') {
          output += `  ${categoryNum}  ${category.name}\n`
        }

        category.items.forEach((item, itemIndex) => {
          const itemNum = `${categoryNum}.${String(itemIndex + 1).padStart(2, '0')}`

          if (outputFormat === 'markdown') {
            output += `- ${itemNum} ${item.name}\n`
          } else if (outputFormat === 'plain') {
            output += `    ${itemNum}  ${item.name}\n`
          }
        })

        if (outputFormat === 'markdown' && category.items.length > 0) {
          output += '\n'
        }
      })
    })

    if (outputFormat === 'csv') {
      output = 'Type,Code,Name\n'
      areas.forEach((area, areaIndex) => {
        const areaNum = startNumber + (areaIndex * areaSize)
        output += `Area,${areaNum},"${area.name}"\n`

        area.categories.forEach((category, categoryIndex) => {
          const categoryNum = areaNum + categoryIndex + 1
          output += `Category,${categoryNum},"${category.name}"\n`

          category.items.forEach((item, itemIndex) => {
            const itemNum = `${categoryNum}.${String(itemIndex + 1).padStart(2, '0')}`
            output += `Item,${itemNum},"${item.name}"\n`
          })
        })
      })
    }

    return output
  }, [areas, outputFormat, startNumber, areaSize])

  // Handle drag end
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      setAreas((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id)
        const newIndex = items.findIndex((item) => item.id === over.id)
        return arrayMove(items, oldIndex, newIndex)
      })
    }

    setActiveId(null)
  }

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  // CRUD Operations
  const handleAddArea = () => {
    const newArea: JDArea = {
      id: uuidv4(),
      name: 'New Area',
      categories: []
    }
    setAreas([...areas, newArea])
  }

  const handleDeleteArea = (areaId: string) => {
    setAreas(areas.filter(a => a.id !== areaId))
  }

  const handleAreaNameChange = (areaId: string, newName: string) => {
    setAreas(areas.map(area =>
      area.id === areaId ? { ...area, name: newName } : area
    ))
  }

  const handleAddCategory = (areaId: string) => {
    setAreas(areas.map(area => {
      if (area.id === areaId) {
        return {
          ...area,
          categories: [...area.categories, { id: uuidv4(), name: 'New Category', items: [] }]
        }
      }
      return area
    }))
  }

  const handleCategoryNameChange = (areaId: string, categoryId: string, newName: string) => {
    setAreas(areas.map(area => {
      if (area.id === areaId) {
        return {
          ...area,
          categories: area.categories.map(cat =>
            cat.id === categoryId ? { ...cat, name: newName } : cat
          )
        }
      }
      return area
    }))
  }

  const handleDeleteCategory = (areaId: string, categoryId: string) => {
    setAreas(areas.map(area => {
      if (area.id === areaId) {
        return {
          ...area,
          categories: area.categories.filter(cat => cat.id !== categoryId)
        }
      }
      return area
    }))
  }

  const handleAddItem = (areaId: string, categoryId: string) => {
    setAreas(areas.map(area => {
      if (area.id === areaId) {
        return {
          ...area,
          categories: area.categories.map(cat => {
            if (cat.id === categoryId) {
              return {
                ...cat,
                items: [...cat.items, { id: uuidv4(), name: 'New Item' }]
              }
            }
            return cat
          })
        }
      }
      return area
    }))
  }

  const handleItemNameChange = (areaId: string, categoryId: string, itemId: string, newName: string) => {
    setAreas(areas.map(area => {
      if (area.id === areaId) {
        return {
          ...area,
          categories: area.categories.map(cat => {
            if (cat.id === categoryId) {
              return {
                ...cat,
                items: cat.items.map(item =>
                  item.id === itemId ? { ...item, name: newName } : item
                )
              }
            }
            return cat
          })
        }
      }
      return area
    }))
  }

  const handleDeleteItem = (areaId: string, categoryId: string, itemId: string) => {
    setAreas(areas.map(area => {
      if (area.id === areaId) {
        return {
          ...area,
          categories: area.categories.map(cat => {
            if (cat.id === categoryId) {
              return {
                ...cat,
                items: cat.items.filter(item => item.id !== itemId)
              }
            }
            return cat
          })
        }
      }
      return area
    }))
  }

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all data? This cannot be undone.')) {
      setAreas(defaultData)
      localStorage.removeItem('jd-index-data')
    }
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generateOutput())
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    const extensions: Record<OutputFormat, string> = {
      markdown: 'md',
      plain: 'txt',
      csv: 'csv',
      shell: 'sh'
    }
    const blob = new Blob([generateOutput()], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `johnny-decimal-index.${extensions[outputFormat]}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>Johnny·Decimal Index Manager</h1>
          <p className="subtitle">Drag to reorder • Auto-numbering • Local storage</p>
        </div>
        <div className="header-actions">
          <button className="btn-secondary" onClick={handleReset}>
            <RotateCcw size={16} /> Reset
          </button>
        </div>
      </header>

      <main className="main">
        <aside className="sidebar">
          <div className="config-card">
            <div className="config-header">
              <Info className="icon" />
              <h2>Settings</h2>
            </div>

            <div className="config-section">
              <h3>Starting Number</h3>
              <div className="input-group">
                <label>
                  <input
                    type="number"
                    min="0"
                    max="900"
                    value={startNumber}
                    onChange={(e) => setStartNumber(Math.max(0, Math.min(900, parseInt(e.target.value) || 0)))}
                  />
                </label>
              </div>
              <p className="hint">Areas will start from {startNumber}</p>
            </div>

            <div className="config-section">
              <h3>Area Size (Numbers per Area)</h3>
              <div className="input-group">
                <label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={areaSize}
                    onChange={(e) => setAreaSize(Math.max(1, Math.min(100, parseInt(e.target.value) || 10)))}
                  />
                </label>
              </div>
              <p className="hint">
                {startNumber >= 100 ? '100' : '10'} numbers per area (auto-detected)
              </p>
            </div>

            <div className="config-section">
              <h3>Output Format</h3>
              <div className="format-buttons">
                <button
                  className={outputFormat === 'markdown' ? 'active' : ''}
                  onClick={() => setOutputFormat('markdown')}
                >
                  Markdown
                </button>
                <button
                  className={outputFormat === 'plain' ? 'active' : ''}
                  onClick={() => setOutputFormat('plain')}
                >
                  Plain
                </button>
                <button
                  className={outputFormat === 'csv' ? 'active' : ''}
                  onClick={() => setOutputFormat('csv')}
                >
                  CSV
                </button>
              </div>
            </div>

            <div className="config-section">
              <h3>Export</h3>
              <div className="export-buttons">
                <button className="btn-primary" onClick={handleCopy}>
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
                <button className="btn-secondary" onClick={handleDownload}>
                  <Download size={16} /> Download
                </button>
              </div>
            </div>

            <div className="save-status">
              {saved ? (
                <><Check size={14} /> Auto-saved</>
              ) : (
                <><Save size={14} /> Saving...</>
              )}
            </div>

            <div className="info-box">
              <p>
                <strong>How it works:</strong><br/>
                1. Set starting number (default: 100)<br/>
                2. Add Areas, Categories, and Items<br/>
                3. Drag to reorder them<br/>
                4. Numbers auto-update
              </p>
            </div>
          </div>
        </aside>

        <section className="content">
          <div className="content-header">
            <div className="stats">
              <span>Areas: {areas.length}</span>
              <span>Categories: {areas.reduce((sum, a) => sum + a.categories.length, 0)}</span>
              <span>Items: {areas.reduce((sum, a) => sum + a.categories.reduce((s, c) => s + c.items.length, 0), 0)}</span>
            </div>
            <button className="btn-add-area" onClick={handleAddArea}>
              <Plus size={18} /> Add Area
            </button>
          </div>

          <div className="areas-grid">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
              onDragStart={handleDragStart}
            >
              <SortableContext
                items={areas.map(a => a.id)}
                strategy={verticalListSortingStrategy}
              >
                {areas.map((area, index) => (
                  <SortableItem key={area.id} id={area.id} isActive={activeId === area.id}>
                    <Area
                      area={area}
                      areaIndex={index}
                      startNumber={startNumber}
                      areaSize={areaSize}
                      onNameChange={handleAreaNameChange}
                      onDelete={handleDeleteArea}
                      onAddCategory={handleAddCategory}
                      onCategoryChange={handleCategoryNameChange}
                      onDeleteCategory={handleDeleteCategory}
                      onAddItem={handleAddItem}
                      onDeleteItem={handleDeleteItem}
                      onItemNameChange={handleItemNameChange}
                    />
                  </SortableItem>
                ))}
              </SortableContext>
            </DndContext>

            {areas.length === 0 && (
              <div className="empty-state">
                <p>No areas yet. Click "Add Area" to get started.</p>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>
          Based on <a href="https://johnnydecimal.com/" target="_blank" rel="noopener noreferrer">Johnny·Decimal</a> system
        </p>
        <p className="credits">Extended Edition • Drag & Drop • Auto-numbering</p>
      </footer>
    </div>
  )
}

export default App
