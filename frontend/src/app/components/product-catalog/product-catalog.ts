import { Component, signal, computed, declareExperimentalWebMcpTool } from '@angular/core';
import { DecimalPipe } from '@angular/common';

type ProductCategory = 'laptops' | 'monitors' | 'keyboards' | 'headsets';

interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
}

@Component({
  imports: [DecimalPipe],
  selector: 'app-product-catalog',
  styleUrl: './product-catalog.scss',
  templateUrl: './product-catalog.html',
})
export class ProductCatalog {
  // Исходный список товаров на сигнале — 4 категории по 20 товаров
  private readonly allProducts = signal<Product[]>([
    // === Ноутбуки (laptops) ===
    { id: 'lap-1', name: 'Ultrabook Pro 14', category: 'laptops', price: 95000 },
    { id: 'lap-2', name: 'Gaming Beast 17', category: 'laptops', price: 160000 },
    { id: 'lap-3', name: 'Business Elite 15', category: 'laptops', price: 82000 },
    { id: 'lap-4', name: 'SlimBook Air 13', category: 'laptops', price: 67000 },
    { id: 'lap-5', name: 'WorkStation X1', category: 'laptops', price: 195000 },
    { id: 'lap-6', name: 'ChromeBook Lite', category: 'laptops', price: 35000 },
    { id: 'lap-7', name: 'Creator Studio 16', category: 'laptops', price: 145000 },
    { id: 'lap-8', name: 'Student Notebook 14', category: 'laptops', price: 42000 },
    { id: 'lap-9', name: 'Titan RTX 18', category: 'laptops', price: 220000 },
    { id: 'lap-10', name: 'EcoBook Green 15', category: 'laptops', price: 58000 },
    { id: 'lap-11', name: 'Foldable Flex 13', category: 'laptops', price: 130000 },
    { id: 'lap-12', name: 'NightWolf RGB 17', category: 'laptops', price: 175000 },
    { id: 'lap-13', name: 'TravelMate 14', category: 'laptops', price: 51000 },
    { id: 'lap-14', name: 'PowerStation M2', category: 'laptops', price: 185000 },
    { id: 'lap-15', name: 'CloudBook WiFi 15', category: 'laptops', price: 48000 },
    { id: 'lap-16', name: 'ProDisplay 16', category: 'laptops', price: 155000 },
    { id: 'lap-17', name: 'BudgetBook 14', category: 'laptops', price: 29000 },
    { id: 'lap-18', name: 'SilentFan Ultra 15', category: 'laptops', price: 99000 },
    { id: 'lap-19', name: 'DualScreen 17', category: 'laptops', price: 210000 },
    { id: 'lap-20', name: 'RuggedBook X', category: 'laptops', price: 110000 },

    // === Мониторы (monitors) ===
    { id: 'mon-1', name: 'Office Display 24"', category: 'monitors', price: 18000 },
    { id: 'mon-2', name: '4K Designer Monitor 27"', category: 'monitors', price: 45000 },
    { id: 'mon-3', name: 'UltraWide 34" Curved', category: 'monitors', price: 52000 },
    { id: 'mon-4', name: 'Budget View 22"', category: 'monitors', price: 11000 },
    { id: 'mon-5', name: 'ProArtist 32" 4K', category: 'monitors', price: 62000 },
    { id: 'mon-6', name: 'Gaming Speed 144Hz 27"', category: 'monitors', price: 38000 },
    { id: 'mon-7', name: 'DualLink 2x24"', category: 'monitors', price: 33000 },
    { id: 'mon-8', name: 'Portable Screen 15.6"', category: 'monitors', price: 16000 },
    { id: 'mon-9', name: 'HDR Elite 40" OLED', category: 'monitors', price: 95000 },
    { id: 'mon-10', name: 'ErgoStand 28"', category: 'monitors', price: 29000 },
    { id: 'mon-11', name: 'MiniLED 27" 120Hz', category: 'monitors', price: 41000 },
    { id: 'mon-12', name: 'Vertical Office 27"', category: 'monitors', price: 22000 },
    { id: 'mon-13', name: 'CinemaWide 49"', category: 'monitors', price: 78000 },
    { id: 'mon-14', name: 'TouchScreen 24"', category: 'monitors', price: 27000 },
    { id: 'mon-15', name: 'NightVision LowLight', category: 'monitors', price: 55000 },
    { id: 'mon-16', name: 'Compact 19" Business', category: 'monitors', price: 9500 },
    { id: 'mon-17', name: 'QuantumDot 30"', category: 'monitors', price: 48000 },
    { id: 'mon-18', name: 'ZeroBorder 32"', category: 'monitors', price: 36000 },
    { id: 'mon-19', name: 'RefreshRate 240Hz 24"', category: 'monitors', price: 44000 },
    { id: 'mon-20', name: 'USB-C Hub 27"', category: 'monitors', price: 31000 },

    // === Клавиатуры (keyboards) ===
    { id: 'kb-1', name: 'Mechanical Pro RGB', category: 'keyboards', price: 8500 },
    { id: 'kb-2', name: 'Silent Touch Low-Profile', category: 'keyboards', price: 6200 },
    { id: 'kb-3', name: 'ErgoWave Split', category: 'keyboards', price: 12000 },
    { id: 'kb-4', name: 'Mini Compact 60%', category: 'keyboards', price: 4500 },
    { id: 'kb-5', name: 'TitanGrip Mechanical', category: 'keyboards', price: 9800 },
    { id: 'kb-6', name: 'Wireless Slim BT', category: 'keyboards', price: 5100 },
    { id: 'kb-7', name: 'Gaming Strike 75%', category: 'keyboards', price: 7300 },
    { id: 'kb-8', name: 'Vintage Typewriter Retro', category: 'keyboards', price: 11000 },
    { id: 'kb-9', name: 'MacroMaster 80%', category: 'keyboards', price: 8900 },
    { id: 'kb-10', name: 'TravelKit Foldable', category: 'keyboards', price: 3800 },
    { id: 'kb-11', name: 'HotSwap Custom 98%', category: 'keyboards', price: 10500 },
    { id: 'kb-12', name: 'Backlight LED Blue', category: 'keyboards', price: 3200 },
    { id: 'kb-13', name: 'DualMode 2.4G + BT', category: 'keyboards', price: 6800 },
    { id: 'kb-14', name: 'Woodgrain Artisan', category: 'keyboards', price: 14000 },
    { id: 'kb-15', name: 'NumberPad Combo', category: 'keyboards', price: 5500 },
    { id: 'kb-16', name: 'StreamDeck Macro KB', category: 'keyboards', price: 15000 },
    { id: 'kb-17', name: 'KidsColorful 70%', category: 'keyboards', price: 2900 },
    { id: 'kb-18', name: 'Noiseless Membrane', category: 'keyboards', price: 2200 },
    { id: 'kb-19', name: 'Aluminum Frame Pro', category: 'keyboards', price: 13500 },
    { id: 'kb-20', name: 'LaserEngrave Custom', category: 'keyboards', price: 7800 },

    // === Наушники (headsets) ===
    { id: 'hs-1', name: 'Studio Monitor HD', category: 'headsets', price: 12000 },
    { id: 'hs-2', name: 'Gaming Surround 7.1', category: 'headsets', price: 8500 },
    { id: 'hs-3', name: 'Wireless ANC Pro', category: 'headsets', price: 18000 },
    { id: 'hs-4', name: 'Budget Buds Lite', category: 'headsets', price: 2500 },
    { id: 'hs-5', name: 'Audiophile Flat Response', category: 'headsets', price: 25000 },
    { id: 'hs-6', name: 'SportRun Waterproof', category: 'headsets', price: 5500 },
    { id: 'hs-7', name: 'Streaming Mic Boom', category: 'headsets', price: 7200 },
    { id: 'hs-8', name: 'Lightweight 180g', category: 'headsets', price: 4800 },
    { id: 'hs-9', name: 'Hi-Res Certified DAC', category: 'headsets', price: 22000 },
    { id: 'hs-10', name: 'OfficeCall Dual Mic', category: 'headsets', price: 6000 },
    { id: 'hs-11', name: 'BassBoost Turbo', category: 'headsets', price: 6800 },
    { id: 'hs-12', name: 'OpenEar Breathable', category: 'headsets', price: 9500 },
    { id: 'hs-13', name: 'RetroVinyl Classic', category: 'headsets', price: 11000 },
    { id: 'hs-14', name: 'USB-C Plug & Play', category: 'headsets', price: 5200 },
    { id: 'hs-15', name: 'NoiseCancel Extreme', category: 'headsets', price: 28000 },
    { id: 'hs-16', name: 'KidsVolumeSafe 85dB', category: 'headsets', price: 3100 },
    { id: 'hs-17', name: 'Transparency Mode BT', category: 'headsets', price: 14500 },
    { id: 'hs-18', name: 'Swappable EarPads', category: 'headsets', price: 8000 },
    { id: 'hs-19', name: 'MultiPoint Connect', category: 'headsets', price: 16000 },
    { id: 'hs-20', name: 'ZeroLag Gaming 2.4G', category: 'headsets', price: 9200 },
  ]);

  // Фильтры, которыми может управлять как пользователь, так и ИИ-агент
  readonly categoryFilter = signal<string | null>(null);
  readonly maxPriceFilter = signal<number | null>(null);

  readonly filteredProducts = computed(() =>
    this.allProducts().filter((p) => {
      const matchCat = !this.categoryFilter() || p.category === this.categoryFilter();
      const matchPrice = !this.maxPriceFilter() || p.price <= this.maxPriceFilter()!;
      return matchCat && matchPrice;
    }),
  );

  constructor() {
    // Регистрация WebMCP-инструмента в контексте инъекций компонента
    declareExperimentalWebMcpTool({
      name: 'search_products',
      description:
        'Фильтрует каталог товаров по категории и максимальной цене, обновляет UI и возвращает список.',
      inputSchema: {
        type: 'object',
        properties: {
          category: {
            type: 'string',
            enum: ['laptops', 'monitors', 'keyboards', 'headsets'],
            description: 'Категория товара',
          },
          maxPrice: {
            type: 'number',
            description: 'Максимальная цена в рублях',
          },
        },
      },
      execute: (args) => {
        // 1. Обновляем сигналы — интерфейс в браузере перерисуется мгновенно
        this.categoryFilter.set(args.category ?? null);
        this.maxPriceFilter.set(args.maxPrice ?? null);

        // 2. Возвращаем агенту структурированный результат
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(this.filteredProducts()),
            },
          ],
        };
      },
    });
  }
}
